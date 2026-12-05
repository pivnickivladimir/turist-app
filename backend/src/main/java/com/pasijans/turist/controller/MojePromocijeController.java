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

import com.pasijans.turist.dto.ApiDto.PonudaPromocijeDto;
import com.pasijans.turist.dto.ApiDto.PromocijaDto;
import com.pasijans.turist.dto.ZahtevDto.PromocijaZahtev;
import com.pasijans.turist.service.PromocijeService;

import jakarta.validation.Valid;

/**
 * Promocije usluga prijavljenog ponudjaca (docs/API.md, "Promocija"). Uloga PONUDJAC (SecurityConfig).
 */
@RestController
@RequestMapping("/api/ja/ponudjac/promocije")
public class MojePromocijeController {

	private final PromocijeService servis;

	public MojePromocijeController(PromocijeService servis) {
		this.servis = servis;
	}

	@GetMapping
	public List<PromocijaDto> moje(@AuthenticationPrincipal Jwt token) {
		return servis.moje(id(token));
	}

	@GetMapping("/ponuda/{slug}")
	public PonudaPromocijeDto ponuda(@AuthenticationPrincipal Jwt token, @PathVariable String slug) {
		return servis.ponuda(id(token), slug);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public PromocijaDto zatrazi(@AuthenticationPrincipal Jwt token, @Valid @RequestBody PromocijaZahtev zahtev) {
		return servis.zatrazi(id(token), zahtev);
	}

	@PostMapping("/{id}/otkazi")
	public PromocijaDto otkazi(@AuthenticationPrincipal Jwt token, @PathVariable Long id) {
		return servis.otkazi(id(token), id);
	}

	private static Long id(Jwt token) {
		return Long.valueOf(token.getSubject());
	}
}
