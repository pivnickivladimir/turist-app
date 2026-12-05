package com.pasijans.turist.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.KorisnikDto;
import com.pasijans.turist.dto.ApiDto.PrijavaDto;
import com.pasijans.turist.dto.ZahtevDto.LozinkaZahtev;
import com.pasijans.turist.dto.ZahtevDto.PrijavaZahtev;
import com.pasijans.turist.dto.ZahtevDto.ProfilZahtev;
import com.pasijans.turist.dto.ZahtevDto.RegistracijaZahtev;
import com.pasijans.turist.service.AuthService;

import jakarta.validation.Valid;

/**
 * Nalozi i prijava (docs/API.md). Registracija i prijava su javne, /ja (citanje, izmena, lozinka) trazi JWT token.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final AuthService auth;

	public AuthController(AuthService auth) {
		this.auth = auth;
	}

	@PostMapping("/registracija")
	@ResponseStatus(HttpStatus.CREATED)
	public PrijavaDto registracija(@Valid @RequestBody RegistracijaZahtev zahtev) {
		return auth.registracija(zahtev);
	}

	@PostMapping("/prijava")
	public PrijavaDto prijava(@Valid @RequestBody PrijavaZahtev zahtev) {
		return auth.prijava(zahtev);
	}

	@GetMapping("/ja")
	public KorisnikDto ja(@AuthenticationPrincipal Jwt token) {
		return auth.ja(Long.valueOf(token.getSubject()));
	}

	@PutMapping("/ja")
	public KorisnikDto izmeniProfil(@AuthenticationPrincipal Jwt token, @Valid @RequestBody ProfilZahtev zahtev) {
		return auth.izmeniProfil(Long.valueOf(token.getSubject()), zahtev);
	}

	@PutMapping("/ja/lozinka")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void promeniLozinku(@AuthenticationPrincipal Jwt token, @Valid @RequestBody LozinkaZahtev zahtev) {
		auth.promeniLozinku(Long.valueOf(token.getSubject()), zahtev);
	}
}
