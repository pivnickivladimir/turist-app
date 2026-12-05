package com.pasijans.turist.entity;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Javni profil turistickog vodica ili domacina (frontend: PONUDJACI).
 * "Clan od" se racuna iz createdAt.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "ponudjac")
public class Ponudjac extends BaseEntity {

	/**
	 * Nalog vlasnika profila. Moze biti prazno za demo ponudjace koji nemaju nalog.
	 */
	@OneToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "korisnik_id", unique = true)
	private Korisnik korisnik;

	/** Deo URL-a, npr. "ana-dejan". */
	@Column(nullable = false, unique = true, length = 80)
	private String slug;

	/** Ime za prikaz, npr. "Marko J." ili "Ana i Dejan". */
	@Column(nullable = false, length = 100)
	private String ime;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "grad_id", nullable = false)
	private Grad grad;

	/** Npr. "Licencirani turisticki vodic" (na frontendu polje "uloga"). */
	@Column(length = 120)
	private String zanimanje;

	@Column(columnDefinition = "TEXT")
	private String opis;

	@ElementCollection
	@CollectionTable(name = "ponudjac_jezik", joinColumns = @JoinColumn(name = "ponudjac_id"))
	@OrderColumn(name = "redosled")
	@Column(name = "jezik", nullable = false, length = 50)
	private List<String> jezici = new ArrayList<>();

	@Column(nullable = false)
	private boolean verifikovan = false;

	/** Boja avatara, npr. "#0c4076". */
	@Column(length = 7)
	private String boja;

	@OneToMany(mappedBy = "ponudjac")
	private List<Usluga> usluge = new ArrayList<>();
}
