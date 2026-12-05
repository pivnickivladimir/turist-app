package com.pasijans.turist.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pasijans.turist.entity.Slika;

public interface SlikaRepository extends JpaRepository<Slika, Long> {

	/** Galerija usluge. */
	List<Slika> findByUslugaIdOrderByRedosledAsc(Long uslugaId);

	/** Slike svih recenzija jedne usluge jednim upitom. */
	List<Slika> findByRecenzijaUslugaIdOrderByRecenzijaIdAscRedosledAsc(Long uslugaId);

	/**
	 * Naslovne slike (prva po redosledu) za vise usluga jednim upitom, za kartice.
	 */
	@Query("""
			select s from Slika s
			where s.usluga.id in :ids
			  and s.redosled = (select min(s2.redosled) from Slika s2 where s2.usluga = s.usluga)
			""")
	List<Slika> naslovneSlike(@Param("ids") Collection<Long> uslugaIds);
}
