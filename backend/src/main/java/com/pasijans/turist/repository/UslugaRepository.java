package com.pasijans.turist.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pasijans.turist.entity.Usluga;
import com.pasijans.turist.entity.enums.StatusUsluge;

public interface UslugaRepository extends JpaRepository<Usluga, Long> {

	/**
	 * Detalji usluge (stranica /usluga/:id). Odmah ucitava grad, kategoriju, ponudjaca i cene;
	 * slike i recenzije se ucitavaju posebno (Hibernate ne dozvoljava fetch vise listi odjednom).
	 */
	@EntityGraph(attributePaths = { "grad", "kategorija", "ponudjac", "cene" })
	Optional<Usluga> findBySlug(String slug);

	boolean existsBySlug(String slug);

	/**
	 * Aktivne i odobrene usluge za kartice, sa opcionim filterima (null = bez filtera).
	 * Sortiranje po oceni i ceni radi servis, jer se te vrednosti racunaju.
	 */
	@EntityGraph(attributePaths = { "grad", "kategorija", "ponudjac" })
	@Query("""
			select u from Usluga u
			where u.aktivna = true
			  and u.status = com.pasijans.turist.entity.enums.StatusUsluge.ODOBRENA
			  and (:grad is null or u.grad.slug = :grad)
			  and (:kategorija is null or u.kategorija.slug = :kategorija)
			  and (:ponudjac is null or u.ponudjac.slug = :ponudjac)
			order by u.id
			""")
	List<Usluga> pretraga(@Param("grad") String gradSlug, @Param("kategorija") String kategorijaSlug,
			@Param("ponudjac") String ponudjacSlug);

	/** Sve usluge ponudjaca, u svim statusima (za njegov panel), najnovije prve. */
	@EntityGraph(attributePaths = { "grad", "kategorija", "ponudjac" })
	List<Usluga> findByPonudjacIdOrderById(Long ponudjacId);

	/** Lista za admina: usluge u datom statusu (null = sve), najstarija izmena prva. */
	@EntityGraph(attributePaths = { "grad", "kategorija", "ponudjac" })
	@Query("""
			select u from Usluga u
			where (:status is null or u.status = :status)
			order by u.updatedAt asc, u.id asc
			""")
	List<Usluga> zaAdmina(@Param("status") StatusUsluge status);

	/** Jednokratno: usluge iz vremena pre polja status postaju odobrene (bile su javne). */
	@Modifying
	@Query("update Usluga u set u.status = com.pasijans.turist.entity.enums.StatusUsluge.ODOBRENA where u.status is null")
	int odobriBezStatusa();
}
