package com.pasijans.turist.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import com.pasijans.turist.entity.enums.JedinicaCene;
import com.pasijans.turist.entity.enums.StatusRezervacije;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Rezervacija usluge. Naziv usluge, cenovni stepen i iznos se cuvaju u trenutku slanja zahteva, pa izmena cena
 * ili brisanje usluge ne menjaju postojece rezervacije ({@code usluga} tada postaje null).
 * {@code createdAt} je vreme slanja zahteva.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "rezervacija")
public class Rezervacija extends BaseEntity {

	/** Turista koji rezervise. */
	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "korisnik_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private Korisnik korisnik;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "usluga_id")
	@OnDelete(action = OnDeleteAction.SET_NULL)
	private Usluga usluga;

	/** Ponudjac kome je zahtev upucen (ostaje i kad se usluga obrise). */
	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "ponudjac_id", nullable = false)
	private Ponudjac ponudjac;

	@Column(nullable = false, length = 150)
	private String nazivUsluge;

	@Column(nullable = false)
	private LocalDate datum;

	@Column(nullable = false)
	private Integer brojOsoba;

	@Column(length = 500)
	private String napomena;

	/** Oznaka cenovnog stepena koji je vazio za broj osoba, npr. "Grupa 2-5". */
	@Column(nullable = false, length = 60)
	private String oznakaStepena;

	/** Cena stepena (po osobi, za grupu ili po noci), u dinarima. */
	@Column(nullable = false, precision = 12, scale = 2)
	private BigDecimal cenaStepenaRsd;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 10)
	private JedinicaCene po;

	/** Iznos za placanje u dinarima. */
	@Column(nullable = false, precision = 12, scale = 2)
	private BigDecimal ukupnoRsd;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private StatusRezervacije status = StatusRezervacije.NA_CEKANJU;

	@Column(length = 500)
	private String razlogOdbijanja;

	/** Kad je ponudjac prihvatio ili odbio. */
	private Instant odluceno;

	private Instant placeno;

	/** Broj placanja kod platnog servisa (za sada demo, npr. "DEMO-000012"). */
	@Column(length = 60)
	private String placanjeRef;

	private Instant otkazano;
}
