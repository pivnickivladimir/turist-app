package com.pasijans.turist.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.pasijans.turist.entity.ZahtevPonudjaca;
import com.pasijans.turist.entity.enums.StatusZahteva;

public interface ZahtevPonudjacaRepository extends JpaRepository<ZahtevPonudjaca, Long> {

	/** Poslednji zahtev korisnika (korisnik moze poslati nov posle odbijenog). */
	Optional<ZahtevPonudjaca> findFirstByKorisnikIdOrderByIdDesc(Long korisnikId);

	boolean existsByKorisnikIdAndStatus(Long korisnikId, StatusZahteva status);

	/** Lista za admina, najnoviji prvi; status null = svi. */
	@Query("""
			select z from ZahtevPonudjaca z join fetch z.korisnik join fetch z.grad
			where :status is null or z.status = :status
			order by z.id desc
			""")
	List<ZahtevPonudjaca> lista(StatusZahteva status);
}
