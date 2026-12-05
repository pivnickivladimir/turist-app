package com.pasijans.turist.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pasijans.turist.entity.Kategorija;

public interface KategorijaRepository extends JpaRepository<Kategorija, Long> {

	Optional<Kategorija> findBySlug(String slug);

	boolean existsBySlug(String slug);

	List<Kategorija> findAllByOrderByIdAsc();
}
