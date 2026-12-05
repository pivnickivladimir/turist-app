package com.pasijans.turist.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.GradDto;
import com.pasijans.turist.dto.ApiDto.KategorijaDto;
import com.pasijans.turist.service.KatalogService;

/**
 * Javni endpointi za gradove i kategorije (docs/API.md).
 */
@RestController
@RequestMapping("/api")
public class KatalogController {

	private final KatalogService katalog;

	public KatalogController(KatalogService katalog) {
		this.katalog = katalog;
	}

	@GetMapping("/gradovi")
	public List<GradDto> gradovi() {
		return katalog.gradovi();
	}

	@GetMapping("/gradovi/{slug}")
	public GradDto grad(@PathVariable String slug) {
		return katalog.grad(slug);
	}

	@GetMapping("/kategorije")
	public List<KategorijaDto> kategorije() {
		return katalog.kategorije();
	}
}
