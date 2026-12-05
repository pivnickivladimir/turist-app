package com.pasijans.turist.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Kategorija usluge: priroda, znamenitosti, sport-rekreacija (dogovor tima). Tabela, a ne enum, da se lako dodaje nova.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "kategorija")
public class Kategorija extends BaseEntity {

	/** Npr. "priroda". */
	@Column(nullable = false, unique = true, length = 60)
	private String slug;

	/** Naziv za filtere, npr. "Sport i rekreacija". */
	@Column(nullable = false, length = 100)
	private String naziv;

	/** Jednina za oznaku na kartici, npr. "Znamenitost". */
	@Column(nullable = false, length = 100)
	private String jednina;

	/** Emoji ikona. */
	@Column(length = 16)
	private String ikona;
}
