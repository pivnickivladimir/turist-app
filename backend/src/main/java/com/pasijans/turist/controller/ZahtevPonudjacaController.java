package com.pasijans.turist.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.pasijans.turist.dto.ApiDto.UgovorDto;
import com.pasijans.turist.dto.ApiDto.ZahtevPonudjacaDto;
import com.pasijans.turist.dto.ZahtevDto.ZahtevPonudjacaZahtev;
import com.pasijans.turist.service.UgovorService;
import com.pasijans.turist.service.ZahtevPonudjacaService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

/**
 * Korisnik aplicira da postane davalac usluga (docs/API.md, "Zahtev ponudjaca").
 */
@RestController
public class ZahtevPonudjacaController {

	private final ZahtevPonudjacaService zahtevi;
	private final UgovorService ugovor;

	public ZahtevPonudjacaController(ZahtevPonudjacaService zahtevi, UgovorService ugovor) {
		this.zahtevi = zahtevi;
		this.ugovor = ugovor;
	}

	/** Javno: tekst ugovora koji se prihvata uz zahtev. */
	@GetMapping("/api/ugovor-ponudjaca")
	public UgovorDto ugovor() {
		return ugovor.trenutni();
	}

	/** multipart/form-data: deo "podaci" (JSON) i fajlovi licnaKarta, uverenje, izvodApr (samo pravno lice). */
	@PostMapping(path = "/api/ja/zahtev-ponudjaca", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@ResponseStatus(HttpStatus.CREATED)
	public ZahtevPonudjacaDto posalji(@AuthenticationPrincipal Jwt token,
			@Valid @RequestPart("podaci") ZahtevPonudjacaZahtev podaci,
			@RequestPart(name = "licnaKarta", required = false) MultipartFile licnaKarta,
			@RequestPart(name = "uverenje", required = false) MultipartFile uverenje,
			@RequestPart(name = "izvodApr", required = false) MultipartFile izvodApr,
			HttpServletRequest request) {
		return zahtevi.posalji(Long.valueOf(token.getSubject()), podaci, licnaKarta, uverenje, izvodApr,
				request.getRemoteAddr());
	}

	/** Poslednji zahtev prijavljenog korisnika; 204 ako ga nema. */
	@GetMapping("/api/ja/zahtev-ponudjaca")
	public ResponseEntity<ZahtevPonudjacaDto> moj(@AuthenticationPrincipal Jwt token) {
		return zahtevi.moj(Long.valueOf(token.getSubject()))
				.map(ResponseEntity::ok)
				.orElseGet(() -> ResponseEntity.noContent().build());
	}
}
