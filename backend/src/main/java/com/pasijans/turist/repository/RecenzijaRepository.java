package com.pasijans.turist.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pasijans.turist.entity.Recenzija;

public interface RecenzijaRepository extends JpaRepository<Recenzija, Long> {

	/** Recenzije usluge, najnovije prve. */
	List<Recenzija> findByUslugaIdOrderByDatumDesc(Long uslugaId);

	/**
	 * Prosek i broj recenzija za vise usluga jednim upitom (za kartice).
	 * Usluge bez recenzija se ne pojavljuju u rezultatu.
	 */
	@Query("""
			select new com.pasijans.turist.repository.Ocena(r.usluga.id, avg(r.ocena), count(r))
			from Recenzija r
			where r.usluga.id in :ids
			group by r.usluga.id
			""")
	List<Ocena> oceneUsluga(@Param("ids") Collection<Long> uslugaIds);

	/** Zbirna ocena ponudjaca: sve recenzije svih njegovih usluga (prosek je 0 ako ih nema). */
	@Query("""
			select new com.pasijans.turist.repository.Ocena(cast(null as Long), coalesce(avg(r.ocena), 0.0), count(r))
			from Recenzija r
			where r.usluga.ponudjac.id = :ponudjacId
			""")
	Ocena ocenaPonudjaca(@Param("ponudjacId") Long ponudjacId);

	/** Da li je korisnik vec ocenio uslugu (jedna recenzija po korisniku). */
	boolean existsByUslugaIdAndKorisnikId(Long uslugaId, Long korisnikId);
}
