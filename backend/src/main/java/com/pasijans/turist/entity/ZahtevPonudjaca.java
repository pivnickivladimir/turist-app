package com.pasijans.turist.entity;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.pasijans.turist.entity.enums.StatusZahteva;

import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Zahtev korisnika da postane ponudjac (davalac usluga). Admin ga odobrava ili odbija.
 * Posle odluke dokumenti se brisu; ostaju podaci profila, prihvatanje ugovora i ko je i kada odlucio.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "zahtev_ponudjaca")
public class ZahtevPonudjaca extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "korisnik_id", nullable = false)
	private Korisnik korisnik;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private StatusZahteva status = StatusZahteva.NA_CEKANJU;

	// --- Podaci za javni profil (posle odobrenja prelaze u Ponudjac) ---

	@Column(nullable = false, length = 100)
	private String ime;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "grad_id", nullable = false)
	private Grad grad;

	/** Zanimanje, npr. "Licencirani turisticki vodic" (u API-ju "uloga", kao kod ponudjaca). */
	@Column(length = 120)
	private String zanimanje;

	@Column(columnDefinition = "TEXT")
	private String opis;

	@ElementCollection
	@CollectionTable(name = "zahtev_ponudjaca_jezik", joinColumns = @JoinColumn(name = "zahtev_id"))
	@OrderColumn(name = "redosled")
	@Column(name = "jezik", nullable = false, length = 50)
	private List<String> jezici = new ArrayList<>();

	// --- Pravno lice ili preduzetnik ---

	@Column(nullable = false)
	private boolean pravnoLice;

	@Column(length = 200)
	private String nazivFirme;

	@Column(length = 9)
	private String pib;

	@Column(length = 8)
	private String maticniBroj;

	/** Datum izdavanja uverenja o nekaznjavanju (ostaje i kad se sam dokument obrise). */
	@Column(nullable = false)
	private LocalDate uverenjeIzdato;

	// --- Prihvatanje ugovora (trajni zapis) ---

	@Column(nullable = false, length = 20)
	private String ugovorVerzija;

	@Column(nullable = false)
	private Instant ugovorPrihvacen;

	@Column(nullable = false, length = 45)
	private String ugovorIp;

	// --- Odluka admina ---

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "odlucio_id")
	private Korisnik odlucio;

	private Instant odluceno;

	@Column(length = 500)
	private String razlogOdbijanja;

	@OneToMany(mappedBy = "zahtev", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<DokumentZahteva> dokumenti = new ArrayList<>();

	public void dodajDokument(DokumentZahteva d) {
		d.setZahtev(this);
		dokumenti.add(d);
	}
}
