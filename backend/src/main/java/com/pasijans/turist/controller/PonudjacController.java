package com.pasijans.turist.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.PonudjacDto;
import com.pasijans.turist.service.PonudjacService;

/**
 * Javni profil ponudjaca (docs/API.md). Njegove usluge: GET /api/usluge?ponudjac={slug}.
 */
@RestController
@RequestMapping("/api/ponudjaci")
public class PonudjacController {

	private final PonudjacService ponudjaci;

	public PonudjacController(PonudjacService ponudjaci) {
		this.ponudjaci = ponudjaci;
	}

	@GetMapping("/{slug}")
	public PonudjacDto ponudjac(@PathVariable String slug) {
		return ponudjaci.ponudjac(slug);
	}
}
