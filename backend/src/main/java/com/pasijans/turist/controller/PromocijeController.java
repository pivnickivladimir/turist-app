package com.pasijans.turist.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.PromovisaneDto;
import com.pasijans.turist.service.PromocijeService;

/**
 * Promovisane usluge u gradu (docs/API.md, "Promocija"). Javno.
 */
@RestController
@RequestMapping("/api/promocije")
public class PromocijeController {

	private final PromocijeService servis;

	public PromocijeController(PromocijeService servis) {
		this.servis = servis;
	}

	@GetMapping
	public PromovisaneDto promovisane(@RequestParam(required = false) String grad) {
		return servis.javno(grad);
	}
}
