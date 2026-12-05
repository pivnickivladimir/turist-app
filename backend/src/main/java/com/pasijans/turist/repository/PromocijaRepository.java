package com.pasijans.turist.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pasijans.turist.entity.Promocija;
import com.pasijans.turist.entity.enums.TipPromocije;

public interface PromocijaRepository extends JpaRepository<Promocija, Long> {

	/** Promocije koje sada vaze u gradu, samo za javne usluge (za kartice: grad, kategorija i ponudjac su ucitani). */
	@Query("""
			select p from Promocija p join fetch p.usluga u
			join fetch u.grad g join fetch u.kategorija join fetch u.ponudjac
			where g.slug = :grad
			  and p.status = com.pasijans.turist.entity.enums.StatusPromocije.UKLJUCENA
			  and p.pocetak <= :t and p.kraj > :t
			  and u.aktivna = true
			  and u.status = com.pasijans.turist.entity.enums.StatusUsluge.ODOBRENA
			""")
	List<Promocija> aktivneUGradu(@Param("grad") String grad, @Param("t") Instant t);

	/** Zauzeta mesta: aktivne promocije date vrste u gradu (i kategoriji, ako je zadata). */
	@Query("""
			select count(p) from Promocija p join p.usluga u
			where p.tip = :tip and u.grad.id = :gradId
			  and (:kategorijaId is null or u.kategorija.id = :kategorijaId)
			  and p.status = com.pasijans.turist.entity.enums.StatusPromocije.UKLJUCENA
			  and p.pocetak <= :t and p.kraj > :t
			""")
	long zauzeto(@Param("tip") TipPromocije tip, @Param("gradId") Long gradId,
			@Param("kategorijaId") Long kategorijaId, @Param("t") Instant t);

	/** Da li usluga vec ima zahtev na cekanju ili promociju koja jos traje, iste vrste. */
	@Query("""
			select count(p) > 0 from Promocija p
			where p.usluga.id = :uslugaId and p.tip = :tip
			  and (p.status = com.pasijans.turist.entity.enums.StatusPromocije.NA_CEKANJU
			       or (p.status = com.pasijans.turist.entity.enums.StatusPromocije.UKLJUCENA and p.kraj > :t))
			""")
	boolean imaOtvorenu(@Param("uslugaId") Long uslugaId, @Param("tip") TipPromocije tip, @Param("t") Instant t);

	@Query("""
			select p from Promocija p join fetch p.usluga u
			join fetch u.grad join fetch u.kategorija join fetch u.ponudjac
			where u.ponudjac.id = :ponudjacId
			order by p.createdAt desc, p.id desc
			""")
	List<Promocija> zaPonudjaca(@Param("ponudjacId") Long ponudjacId);

	@Query("""
			select p from Promocija p join fetch p.usluga u
			join fetch u.grad join fetch u.kategorija join fetch u.ponudjac
			order by p.createdAt asc, p.id asc
			""")
	List<Promocija> sve();

	@Query("""
			select p from Promocija p join fetch p.usluga u
			join fetch u.grad join fetch u.kategorija join fetch u.ponudjac pon left join fetch pon.korisnik
			where p.id = :id
			""")
	Optional<Promocija> saUslugom(@Param("id") Long id);
}
