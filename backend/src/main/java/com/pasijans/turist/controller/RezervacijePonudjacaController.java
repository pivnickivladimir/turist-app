package com.pasijans.turist.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.RezervacijaDto;
import com.pasijans.turist.dto.ZahtevDto.OdbijanjeZahtev;
import com.pasijans.turist.service.RezervacijeService;

import jakarta.validation.Valid;

/**
 * Zahtevi za rezervaciju usluga ponudjaca (docs/API.md, "Rezervacije"). Uloga PONUDJAC (SecurityConfig).
 */
@RestController
@RequestMapping("/api/ja/ponudjac/rezervacije")
public class RezervacijePonudjacaController {

	private final RezervacijeService servis;

	public RezervacijePonudjacaController(RezervacijeService servis) {
		this.servis = servis;
	}

	@GetMapping
	public List<RezervacijaDto> lista(@AuthenticationPrincipal Jwt token) {
		return servis.zaPonudjaca(id(token));
	}

	@PostMapping("/{id}/prihvati")
	public RezervacijaDto prihvati(@AuthenticationPrincipal Jwt token, @PathVariable Long id) {
		return servis.prihvati(id(token), id);
	}

	@PostMapping("/{id}/odbij")
	public RezervacijaDto odbij(@AuthenticationPrincipal Jwt token, @PathVariable Long id,
			@Valid @RequestBody OdbijanjeZahtev zahtev) {
		return servis.odbij(id(token), id, zahtev.razlog());
	}

	private static Long id(Jwt token) {
		return Long.valueOf(token.getSubject());
	}
}
