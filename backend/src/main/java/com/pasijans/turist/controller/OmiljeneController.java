package com.pasijans.turist.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.UslugaKratkoDto;
import com.pasijans.turist.service.OmiljeneService;

/**
 * Omiljene usluge (docs/API.md, "Omiljene"). Svaki prijavljen korisnik.
 */
@RestController
@RequestMapping("/api/ja/omiljene")
public class OmiljeneController {

	private final OmiljeneService servis;

	public OmiljeneController(OmiljeneService servis) {
		this.servis = servis;
	}

	@GetMapping
	public List<UslugaKratkoDto> lista(@AuthenticationPrincipal Jwt token) {
		return servis.lista(Long.valueOf(token.getSubject()));
	}

	@PutMapping("/{slug}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void dodaj(@AuthenticationPrincipal Jwt token, @PathVariable String slug) {
		servis.dodaj(Long.valueOf(token.getSubject()), slug);
	}

	@DeleteMapping("/{slug}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void ukloni(@AuthenticationPrincipal Jwt token, @PathVariable String slug) {
		servis.ukloni(Long.valueOf(token.getSubject()), slug);
	}
}
