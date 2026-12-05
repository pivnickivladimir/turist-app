package com.pasijans.turist.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Kategorija usluge (vodic, smestaj, iskustvo...). Tabela, a ne enum, jer kategorije jos nisu konacne.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "kategorija")
public class Kategorija extends BaseEntity {

	/** Npr. "vodic". */
	@Column(nullable = false, unique = true, length = 60)
	private String slug;

	/** Mnozina za filtere, npr. "Turisticki vodici". */
	@Column(nullable = false, length = 100)
	private String naziv;

	/** Jednina za oznaku na kartici, npr. "Tura sa vodicem". */
	@Column(nullable = false, length = 100)
	private String jednina;

	/** Emoji ikona. */
	@Column(length = 16)
	private String ikona;
}
