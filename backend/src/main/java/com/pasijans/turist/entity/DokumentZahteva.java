package com.pasijans.turist.entity;

import com.pasijans.turist.entity.enums.TipDokumenta;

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
 * Otpremljen dokument uz zahtev ponudjaca. Sam fajl je na disku ({@code app.dokumenti.folder}), ovde su
 * samo podaci o njemu. Fajl i ovaj red se brisu kad admin odobri ili odbije zahtev.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "dokument_zahteva")
public class DokumentZahteva extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "zahtev_id", nullable = false)
	private ZahtevPonudjaca zahtev;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 40)
	private TipDokumenta tip;

	/** Ime fajla kod korisnika (samo za prikaz adminu). */
	@Column(nullable = false, length = 200)
	private String originalnoIme;

	/** application/pdf, image/jpeg ili image/png (provereno po sadrzaju fajla). */
	@Column(nullable = false, length = 50)
	private String vrsta;

	@Column(nullable = false)
	private long velicina;

	/** Ime fajla na disku (nasumicno, bez licnih podataka). */
	@Column(nullable = false, length = 80)
	private String fajl;
}
