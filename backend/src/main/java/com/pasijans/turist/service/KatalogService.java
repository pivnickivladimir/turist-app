package com.pasijans.turist.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pasijans.turist.dto.ApiDto.GradDto;
import com.pasijans.turist.dto.ApiDto.KategorijaDto;
import com.pasijans.turist.exception.ResourceNotFoundException;
import com.pasijans.turist.mapper.ApiMapper;
import com.pasijans.turist.repository.GradRepository;
import com.pasijans.turist.repository.KategorijaRepository;

/**
 * Sifarnici: gradovi i kategorije.
 */
@Service
@Transactional(readOnly = true)
public class KatalogService {

	private final GradRepository gradovi;
	private final KategorijaRepository kategorije;

	public KatalogService(GradRepository gradovi, KategorijaRepository kategorije) {
		this.gradovi = gradovi;
		this.kategorije = kategorije;
	}

	public List<GradDto> gradovi() {
		return gradovi.findAllByOrderByIdAsc().stream().map(ApiMapper::grad).toList();
	}

	public GradDto grad(String slug) {
		return gradovi.findBySlug(slug)
				.map(ApiMapper::grad)
				.orElseThrow(() -> new ResourceNotFoundException("Grad '" + slug + "' nije pronadjen"));
	}

	public List<KategorijaDto> kategorije() {
		return kategorije.findAllByOrderByIdAsc().stream().map(ApiMapper::kategorija).toList();
	}
}
