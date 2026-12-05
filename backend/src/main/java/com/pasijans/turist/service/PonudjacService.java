package com.pasijans.turist.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pasijans.turist.dto.ApiDto.OcenaDto;
import com.pasijans.turist.dto.ApiDto.PonudjacDto;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.exception.ResourceNotFoundException;
import com.pasijans.turist.mapper.ApiMapper;
import com.pasijans.turist.repository.Ocena;
import com.pasijans.turist.repository.PonudjacRepository;
import com.pasijans.turist.repository.RecenzijaRepository;

@Service
@Transactional(readOnly = true)
public class PonudjacService {

	private final PonudjacRepository ponudjaci;
	private final RecenzijaRepository recenzije;

	public PonudjacService(PonudjacRepository ponudjaci, RecenzijaRepository recenzije) {
		this.ponudjaci = ponudjaci;
		this.recenzije = recenzije;
	}

	/** Profil ponudjaca; usluge frontend dobija posebno (GET /api/usluge?ponudjac=slug). */
	public PonudjacDto ponudjac(String slug) {
		Ponudjac p = ponudjaci.findBySlug(slug)
				.orElseThrow(() -> new ResourceNotFoundException("Ponudjac '" + slug + "' nije pronadjen"));
		return uDto(p);
	}

	/** Ceo ponudjac sa zbirnom ocenom svih njegovih usluga. */
	PonudjacDto uDto(Ponudjac p) {
		Ocena o = recenzije.ocenaPonudjaca(p.getId());
		return ApiMapper.ponudjac(p, OcenaDto.of(o.prosek(), o.broj()));
	}
}
