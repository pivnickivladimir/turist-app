package com.pasijans.turist.controller;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.ZahtevPonudjacaDto;
import com.pasijans.turist.dto.ApiDto.ZahtevPonudjacaKratkoDto;
import com.pasijans.turist.dto.ZahtevDto.OdbijanjeZahtev;
import com.pasijans.turist.entity.enums.StatusZahteva;
import com.pasijans.turist.service.ZahtevPonudjacaService;
import com.pasijans.turist.service.ZahtevPonudjacaService.Preuzimanje;

import jakarta.validation.Valid;

/**
 * Admin pregleda zahteve ponudjaca i odlucuje. Ceo /api/admin/** trazi ulogu ADMIN (SecurityConfig).
 */
@RestController
@RequestMapping("/api/admin/zahtevi")
public class AdminZahtevController {

	private final ZahtevPonudjacaService zahtevi;

	public AdminZahtevController(ZahtevPonudjacaService zahtevi) {
		this.zahtevi = zahtevi;
	}

	/** ?status=NA_CEKANJU | ODOBREN | ODBIJEN (bez parametra: svi). */
	@GetMapping
	public List<ZahtevPonudjacaKratkoDto> lista(@RequestParam(required = false) StatusZahteva status) {
		return zahtevi.lista(status);
	}

	@GetMapping("/{id}")
	public ZahtevPonudjacaDto detalj(@PathVariable Long id) {
		return zahtevi.detalj(id);
	}

	/** Sam fajl dokumenta. Ne kesira se i ne sme se "pogadjati" vrsta (nosniff). */
	@GetMapping("/{id}/dokumenti/{dokumentId}")
	public ResponseEntity<Resource> dokument(@PathVariable Long id, @PathVariable Long dokumentId) {
		Preuzimanje p = zahtevi.dokument(id, dokumentId);
		return ResponseEntity.ok()
				.contentType(MediaType.parseMediaType(p.vrsta()))
				.header(HttpHeaders.CONTENT_DISPOSITION,
						ContentDisposition.inline().filename(p.naziv(), StandardCharsets.UTF_8).build().toString())
				.header("X-Content-Type-Options", "nosniff")
				.cacheControl(CacheControl.noStore())
				.body(p.fajl());
	}

	@PostMapping("/{id}/odobri")
	public ZahtevPonudjacaDto odobri(@PathVariable Long id, @AuthenticationPrincipal Jwt token) {
		return zahtevi.odobri(id, Long.valueOf(token.getSubject()));
	}

	@PostMapping("/{id}/odbij")
	public ZahtevPonudjacaDto odbij(@PathVariable Long id, @AuthenticationPrincipal Jwt token,
			@Valid @RequestBody OdbijanjeZahtev zahtev) {
		return zahtevi.odbij(id, Long.valueOf(token.getSubject()), zahtev.razlog());
	}
}
