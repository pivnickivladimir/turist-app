package com.pasijans.turist.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.RezervacijaDto;
import com.pasijans.turist.dto.ZahtevDto.RezervacijaZahtev;
import com.pasijans.turist.service.RezervacijeService;

import jakarta.validation.Valid;

/**
 * Rezervacije turiste (docs/API.md, "Rezervacije"). Svaki prijavljen korisnik.
 */
@RestController
@RequestMapping("/api/ja/rezervacije")
public class RezervacijeController {

	private final RezervacijeService servis;

	public RezervacijeController(RezervacijeService servis) {
		this.servis = servis;
	}

	@GetMapping
	public List<RezervacijaDto> moje(@AuthenticationPrincipal Jwt token) {
		return servis.moje(id(token));
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public RezervacijaDto nova(@AuthenticationPrincipal Jwt token, @Valid @RequestBody RezervacijaZahtev zahtev) {
		return servis.nova(id(token), zahtev);
	}

	@PostMapping("/{id}/otkazi")
	public RezervacijaDto otkazi(@AuthenticationPrincipal Jwt token, @PathVariable Long id) {
		return servis.otkazi(id(token), id);
	}

	/** Demo placanje: telo se ne salje, podaci kartice ostaju u pretrazivacu. */
	@PostMapping("/{id}/plati")
	public RezervacijaDto plati(@AuthenticationPrincipal Jwt token, @PathVariable Long id) {
		return servis.plati(id(token), id);
	}

	private static Long id(Jwt token) {
		return Long.valueOf(token.getSubject());
	}
}
