package com.pasijans.turist.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.PromocijaDto;
import com.pasijans.turist.dto.ZahtevDto.OdbijanjeZahtev;
import com.pasijans.turist.service.PromocijeService;

import jakarta.validation.Valid;

/**
 * Admin ukljucuje promociju posle rucne uplate (docs/API.md, "Promocija"). Uloga ADMIN.
 */
@RestController
@RequestMapping("/api/admin/promocije")
public class AdminPromocijaController {

	private final PromocijeService servis;

	public AdminPromocijaController(PromocijeService servis) {
		this.servis = servis;
	}

	@GetMapping
	public List<PromocijaDto> lista(@RequestParam(required = false) String status) {
		return servis.zaAdmina(status);
	}

	@PostMapping("/{id}/ukljuci")
	public PromocijaDto ukljuci(@PathVariable Long id) {
		return servis.ukljuci(id);
	}

	@PostMapping("/{id}/odbij")
	public PromocijaDto odbij(@PathVariable Long id, @Valid @RequestBody OdbijanjeZahtev zahtev) {
		return servis.odbij(id, zahtev.razlog());
	}

	@PostMapping("/{id}/iskljuci")
	public PromocijaDto iskljuci(@PathVariable Long id) {
		return servis.iskljuci(id);
	}
}
