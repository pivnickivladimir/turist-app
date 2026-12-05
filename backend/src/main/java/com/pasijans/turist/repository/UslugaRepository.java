package com.pasijans.turist.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pasijans.turist.entity.Usluga;

public interface UslugaRepository extends JpaRepository<Usluga, Long> {

	/**
	 * Detalji usluge (stranica /usluga/:id). Odmah ucitava grad, kategoriju, ponudjaca i cene;
	 * slike i recenzije se ucitavaju posebno (Hibernate ne dozvoljava fetch vise listi odjednom).
	 */
	@EntityGraph(attributePaths = { "grad", "kategorija", "ponudjac", "cene" })
	Optional<Usluga> findBySlug(String slug);

	boolean existsBySlug(String slug);

	/**
	 * Aktivne usluge za kartice, sa opcionim filterima (null = bez filtera).
	 * Sortiranje po oceni i ceni radi servis, jer se te vrednosti racunaju.
	 */
	@EntityGraph(attributePaths = { "grad", "kategorija", "ponudjac" })
	@Query("""
			select u from Usluga u
			where u.aktivna = true
			  and (:grad is null or u.grad.slug = :grad)
			  and (:kategorija is null or u.kategorija.slug = :kategorija)
			  and (:ponudjac is null or u.ponudjac.slug = :ponudjac)
			order by u.id
			""")
	List<Usluga> pretraga(@Param("grad") String gradSlug, @Param("kategorija") String kategorijaSlug,
			@Param("ponudjac") String ponudjacSlug);

	/** Sve usluge ponudjaca, i neaktivne (za njegov panel). */
	@EntityGraph(attributePaths = { "grad", "kategorija" })
	List<Usluga> findByPonudjacIdOrderById(Long ponudjacId);
}
