package com.pasijans.turist.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Grad prikazan na mapi (frontend: data/gradovi.js).
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "grad")
public class Grad extends BaseEntity {

	/** Deo URL-a, npr. "novi-sad". */
	@Column(nullable = false, unique = true, length = 60)
	private String slug;

	@Column(nullable = false, length = 100)
	private String naziv;

	/** Tacan naslov clanka na sr.wikipedia.org (cirilica), npr. "Нови Сад". */
	@Column(length = 150)
	private String wikiNaslov;

	@Column(nullable = false)
	private Double lat;

	@Column(nullable = false)
	private Double lng;
}
