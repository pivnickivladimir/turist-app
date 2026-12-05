package com.pasijans.turist.entity;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Recenzija usluge. Ko sme da pise recenzije jos nije odluceno.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "recenzija")
public class Recenzija extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "usluga_id", nullable = false)
	private Usluga usluga;

	/** Nalog autora. Prazno za demo recenzije bez naloga. */
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "korisnik_id")
	private Korisnik korisnik;

	/** Ime za prikaz, npr. "Sarah". */
	@Column(nullable = false, length = 100)
	private String autor;

	/** Zemlja autora, npr. "Nemacka". */
	@Column(length = 100)
	private String zemlja;

	@Column(nullable = false)
	private LocalDate datum;

	@Min(1)
	@Max(5)
	@Column(nullable = false)
	private Integer ocena;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String tekst;

	@OneToMany(mappedBy = "recenzija", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("redosled ASC")
	private List<Slika> slike = new ArrayList<>();

	public void dodajSliku(Slika slika) {
		slika.setRecenzija(this);
		slike.add(slika);
	}
}
