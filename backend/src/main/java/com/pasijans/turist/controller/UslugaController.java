package com.pasijans.turist.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.UslugaDto;
import com.pasijans.turist.dto.ApiDto.UslugaKratkoDto;
import com.pasijans.turist.service.UslugaService;

/**
 * Javni endpointi za usluge (docs/API.md).
 */
@RestController
@RequestMapping("/api/usluge")
public class UslugaController {

	private final UslugaService usluge;

	public UslugaController(UslugaService usluge) {
		this.usluge = usluge;
	}

	/** Npr. /api/usluge?grad=beograd&kategorija=priroda&ponudjac=marko (svi parametri opcioni). */
	@GetMapping
	public List<UslugaKratkoDto> lista(
			@RequestParam(required = false) String grad,
			@RequestParam(required = false) String kategorija,
			@RequestParam(required = false) String ponudjac) {
		return usluge.lista(grad, kategorija, ponudjac);
	}

	@GetMapping("/{slug}")
	public UslugaDto usluga(@PathVariable String slug) {
		return usluge.detalj(slug);
	}
}
