package com.pasijans.turist.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pasijans.turist.dto.ApiDto.UslugaPonudjacaDto;
import com.pasijans.turist.dto.ApiDto.UslugaPonudjacaKratkoDto;
import com.pasijans.turist.dto.ZahtevDto.OdbijanjeZahtev;
import com.pasijans.turist.service.UredjivanjeUslugaService;

import jakarta.validation.Valid;

/**
 * Odobravanje usluga (docs/API.md, "Admin: usluge"). /api/admin/** trazi ulogu ADMIN.
 */
@RestController
@RequestMapping("/api/admin/usluge")
public class AdminUslugaController {

	private final UredjivanjeUslugaService servis;

	public AdminUslugaController(UredjivanjeUslugaService servis) {
		this.servis = servis;
	}

	/** Bez parametra: sve; ?status=NA_CEKANJU | ODOBRENA | ODBIJENA. */
	@GetMapping
	public List<UslugaPonudjacaKratkoDto> lista(@RequestParam(required = false) String status) {
		return servis.zaAdmina(status);
	}

	@GetMapping("/{slug}")
	public UslugaPonudjacaDto detalj(@PathVariable String slug) {
		return servis.zaAdminaDetalj(slug);
	}

	@PostMapping("/{slug}/odobri")
	public UslugaPonudjacaDto odobri(@PathVariable String slug) {
		return servis.odobri(slug);
	}

	@PostMapping("/{slug}/odbij")
	public UslugaPonudjacaDto odbij(@PathVariable String slug, @Valid @RequestBody OdbijanjeZahtev zahtev) {
		return servis.odbij(slug, zahtev.razlog());
	}
}
