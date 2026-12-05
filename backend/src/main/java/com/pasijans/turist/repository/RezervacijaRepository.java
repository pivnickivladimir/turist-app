package com.pasijans.turist.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.pasijans.turist.entity.Rezervacija;

public interface RezervacijaRepository extends JpaRepository<Rezervacija, Long> {

	/** Rezervacije turiste, poslednja poslata prva. */
	@EntityGraph(attributePaths = { "korisnik", "usluga", "usluga.grad", "usluga.kategorija", "ponudjac" })
	List<Rezervacija> findByKorisnikIdOrderByCreatedAtDescIdDesc(Long korisnikId);

	/** Zahtevi za usluge ponudjaca, poslednji poslat prvi. */
	@EntityGraph(attributePaths = { "korisnik", "usluga", "usluga.grad", "usluga.kategorija", "ponudjac" })
	List<Rezervacija> findByPonudjacIdOrderByCreatedAtDescIdDesc(Long ponudjacId);

	@EntityGraph(attributePaths = { "korisnik", "usluga", "usluga.grad", "usluga.kategorija", "ponudjac",
			"ponudjac.korisnik" })
	Optional<Rezervacija> findWithSveById(Long id);
}
