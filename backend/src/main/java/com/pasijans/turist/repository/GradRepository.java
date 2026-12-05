package com.pasijans.turist.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pasijans.turist.entity.Grad;

public interface GradRepository extends JpaRepository<Grad, Long> {

	Optional<Grad> findBySlug(String slug);

	boolean existsBySlug(String slug);

	/** Redosled unosa (kao u seed-u: veci gradovi prvi). */
	List<Grad> findAllByOrderByIdAsc();
}
