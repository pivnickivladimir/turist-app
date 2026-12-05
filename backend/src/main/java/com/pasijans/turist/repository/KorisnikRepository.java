package com.pasijans.turist.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pasijans.turist.entity.Korisnik;

public interface KorisnikRepository extends JpaRepository<Korisnik, Long> {

	/** Za prijavu. */
	Optional<Korisnik> findByEmailIgnoreCase(String email);

	/** Za registraciju: da li je email zauzet. */
	boolean existsByEmailIgnoreCase(String email);
}
