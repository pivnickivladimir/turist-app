package com.pasijans.turist.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.pasijans.turist.entity.Ponudjac;

public interface PonudjacRepository extends JpaRepository<Ponudjac, Long> {

	/** Profil ponudjaca (stranica /ponudjac/:id), odmah sa gradom. */
	@EntityGraph(attributePaths = "grad")
	Optional<Ponudjac> findBySlug(String slug);

	boolean existsBySlug(String slug);

	/** Profil ulogovanog ponudjaca. */
	Optional<Ponudjac> findByKorisnikId(Long korisnikId);
}
