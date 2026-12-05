package com.pasijans.turist.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pasijans.turist.dto.ApiDto.UslugaKratkoDto;
import com.pasijans.turist.entity.Omiljena;
import com.pasijans.turist.entity.Usluga;
import com.pasijans.turist.entity.enums.StatusUsluge;
import com.pasijans.turist.exception.ResourceNotFoundException;
import com.pasijans.turist.repository.KorisnikRepository;
import com.pasijans.turist.repository.OmiljenaRepository;
import com.pasijans.turist.repository.UslugaRepository;

/**
 * Omiljene usluge prijavljenog korisnika (docs/API.md, "Omiljene"). Dodavanje i uklanjanje su idempotentni.
 */
@Service
@Transactional(readOnly = true)
public class OmiljeneService {

	private final OmiljenaRepository omiljene;
	private final UslugaRepository usluge;
	private final KorisnikRepository korisnici;
	private final UslugaService uslugaService;

	public OmiljeneService(OmiljenaRepository omiljene, UslugaRepository usluge, KorisnikRepository korisnici,
			UslugaService uslugaService) {
		this.omiljene = omiljene;
		this.usluge = usluge;
		this.korisnici = korisnici;
		this.uslugaService = uslugaService;
	}

	public List<UslugaKratkoDto> lista(Long korisnikId) {
		return uslugaService.kartice(omiljene.javneUsluge(korisnikId));
	}

	/** Dodaje javnu uslugu u omiljene; ako je vec tu, ne radi nista. Usluga koja nije javna: 404. */
	@Transactional
	public void dodaj(Long korisnikId, String slug) {
		Usluga u = javna(slug);
		if (!omiljene.existsByKorisnikIdAndUslugaId(korisnikId, u.getId())) {
			omiljene.save(new Omiljena(korisnici.getReferenceById(korisnikId), u));
		}
	}

	/** Uklanja uslugu iz omiljenih; ako nije bila tu, ne radi nista. Nepostojeca usluga: 404. */
	@Transactional
	public void ukloni(Long korisnikId, String slug) {
		Usluga u = usluge.findBySlug(slug).orElseThrow(() -> nema(slug));
		omiljene.ukloni(korisnikId, u.getId());
	}

	private Usluga javna(String slug) {
		return usluge.findBySlug(slug)
				.filter(u -> u.isAktivna() && u.getStatus() == StatusUsluge.ODOBRENA)
				.orElseThrow(() -> nema(slug));
	}

	private static ResourceNotFoundException nema(String slug) {
		return new ResourceNotFoundException("Usluga '" + slug + "' nije pronadjena");
	}
}
