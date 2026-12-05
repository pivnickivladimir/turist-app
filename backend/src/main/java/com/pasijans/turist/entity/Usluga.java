package com.pasijans.turist.entity;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import com.pasijans.turist.entity.enums.StatusUsluge;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Ponuda ponudjaca (tura, aktivnost, iskustvo) u kategoriji priroda, znamenitosti ili sport i rekreacija.
 * Prosecna ocena i pocetna cena se ne cuvaju, vec se racunaju.
 * Javno se vide samo aktivne i odobrene usluge ({@link StatusUsluge#ODOBRENA}).
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "usluga")
public class Usluga extends BaseEntity {

	/** Deo URL-a, npr. "kalemegdan-dorcol". */
	@Column(nullable = false, unique = true, length = 120)
	private String slug;

	@Column(nullable = false, length = 200)
	private String naziv;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "kategorija_id", nullable = false)
	private Kategorija kategorija;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "grad_id", nullable = false)
	private Grad grad;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "ponudjac_id", nullable = false)
	private Ponudjac ponudjac;

	/** Kratak tekst za karticu. */
	@Column(nullable = false, length = 500)
	private String kratakOpis;

	/** Pun opis, pasus po pasus. */
	@ElementCollection
	@CollectionTable(name = "usluga_opis", joinColumns = @JoinColumn(name = "usluga_id"))
	@OrderColumn(name = "redosled")
	@Column(name = "pasus", nullable = false, columnDefinition = "TEXT")
	private List<String> opis = new ArrayList<>();

	@Embedded
	private Trajanje trajanje;

	/** Sta je ukljuceno u cenu, npr. "Licencirani vodic". */
	@ElementCollection
	@CollectionTable(name = "usluga_ukljuceno", joinColumns = @JoinColumn(name = "usluga_id"))
	@OrderColumn(name = "redosled")
	@Column(name = "stavka", nullable = false, length = 200)
	private List<String> ukljuceno = new ArrayList<>();

	/** Neaktivne usluge se ne prikazuju u pretrazi. */
	@Column(nullable = false)
	private boolean aktivna = true;

	/**
	 * Nova i izmenjena usluga ceka odobrenje admina. U bazi kolona sme biti null samo za usluge iz vremena pre
	 * ovog polja; {@code PripremaUsluga} ih pri pokretanju postavlja na ODOBRENA.
	 */
	@Enumerated(EnumType.STRING)
	@Column(length = 20)
	private StatusUsluge status = StatusUsluge.NA_CEKANJU;

	/** Razlog koji admin upise kad odbije uslugu; brise se pri sledecoj izmeni. */
	@Column(length = 500)
	private String razlogOdbijanja;

	/** Kad je admin poslednji put odlucio (odobrio ili odbio). */
	private Instant odluceno;

	@OneToMany(mappedBy = "usluga", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("minLjudi ASC")
	private List<CenovniStepen> cene = new ArrayList<>();

	@OneToMany(mappedBy = "usluga", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("redosled ASC")
	private List<Slika> slike = new ArrayList<>();

	@OneToMany(mappedBy = "usluga", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("datum DESC")
	private List<Recenzija> recenzije = new ArrayList<>();

	public void dodajCenu(CenovniStepen stepen) {
		stepen.setUsluga(this);
		cene.add(stepen);
	}

	public void dodajSliku(Slika slika) {
		slika.setUsluga(this);
		slike.add(slika);
	}

	public void dodajRecenziju(Recenzija recenzija) {
		recenzija.setUsluga(this);
		recenzije.add(recenzija);
	}
}
