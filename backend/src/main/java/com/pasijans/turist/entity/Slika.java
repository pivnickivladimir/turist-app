package com.pasijans.turist.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Fotografija usluge ili recenzije. Za sada samo URL (Wikimedia Commons), bez otpremanja fajlova.
 * Popunjeno je tacno jedno od polja usluga / recenzija.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "slika")
public class Slika extends BaseEntity {

	@Column(nullable = false, length = 1000)
	private String url;

	@Column(length = 200)
	private String autor;

	/** Npr. "CC BY-SA 4.0". */
	@Column(length = 100)
	private String licenca;

	/** Stranica izvora (npr. fajl na Commons-u). */
	@Column(length = 1000)
	private String izvor;

	@Column(nullable = false)
	private Integer redosled = 0;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "usluga_id")
	private Usluga usluga;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "recenzija_id")
	private Recenzija recenzija;
}
