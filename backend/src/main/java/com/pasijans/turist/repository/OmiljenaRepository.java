package com.pasijans.turist.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pasijans.turist.entity.Omiljena;
import com.pasijans.turist.entity.Usluga;

public interface OmiljenaRepository extends JpaRepository<Omiljena, Long> {

	/**
	 * Omiljene usluge korisnika koje su javne (aktivne i odobrene), poslednje dodata prva.
	 * Usluga koja u medjuvremenu nije javna se ne vraca, ali zapis ostaje (vraca se kad ponovo postane javna).
	 */
	@Query("""
			select u from Omiljena o join o.usluga u
			join fetch u.grad join fetch u.kategorija join fetch u.ponudjac
			where o.korisnik.id = :korisnikId
			  and u.aktivna = true
			  and u.status = com.pasijans.turist.entity.enums.StatusUsluge.ODOBRENA
			order by o.createdAt desc, o.id desc
			""")
	List<Usluga> javneUsluge(@Param("korisnikId") Long korisnikId);

	boolean existsByKorisnikIdAndUslugaId(Long korisnikId, Long uslugaId);

	@Modifying
	@Query("delete from Omiljena o where o.korisnik.id = :korisnikId and o.usluga.id = :uslugaId")
	int ukloni(@Param("korisnikId") Long korisnikId, @Param("uslugaId") Long uslugaId);
}
