package com.pasijans.turist.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.UslugaPonudjacaDto;
import com.pasijans.turist.dto.ApiDto.UslugaPonudjacaKratkoDto;
import com.pasijans.turist.dto.ZahtevDto.UslugaZahtev;
import com.pasijans.turist.service.UredjivanjeUslugaService;

import jakarta.validation.Valid;

/**
 * Usluge prijavljenog ponudjaca (docs/API.md, "/api/ja/usluge"). Trazi ulogu PONUDJAC (SecurityConfig).
 */
@RestController
@RequestMapping("/api/ja/usluge")
public class MojeUslugeController {

	private final UredjivanjeUslugaService servis;

	public MojeUslugeController(UredjivanjeUslugaService servis) {
		this.servis = servis;
	}

	@GetMapping
	public List<UslugaPonudjacaKratkoDto> moje(@AuthenticationPrincipal Jwt token) {
		return servis.moje(id(token));
	}

	@GetMapping("/{slug}")
	public UslugaPonudjacaDto moja(@AuthenticationPrincipal Jwt token, @PathVariable String slug) {
		return servis.moja(id(token), slug);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public UslugaPonudjacaDto nova(@AuthenticationPrincipal Jwt token, @Valid @RequestBody UslugaZahtev zahtev) {
		return servis.nova(id(token), zahtev);
	}

	@PutMapping("/{slug}")
	public UslugaPonudjacaDto izmeni(@AuthenticationPrincipal Jwt token, @PathVariable String slug,
			@Valid @RequestBody UslugaZahtev zahtev) {
		return servis.izmeni(id(token), slug, zahtev);
	}

	@DeleteMapping("/{slug}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void obrisi(@AuthenticationPrincipal Jwt token, @PathVariable String slug) {
		servis.obrisi(id(token), slug);
	}

	private static Long id(Jwt token) {
		return Long.valueOf(token.getSubject());
	}
}
