package com.pasijans.turist.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pasijans.turist.entity.CenovniStepen;

public interface CenovniStepenRepository extends JpaRepository<CenovniStepen, Long> {

	/**
	 * Cene za vise usluga jednim upitom (za kartice: "od X po osobi"), da se izbegne N+1.
	 */
	List<CenovniStepen> findByUslugaIdInOrderByUslugaIdAscMinLjudiAsc(Collection<Long> uslugaIds);
}
