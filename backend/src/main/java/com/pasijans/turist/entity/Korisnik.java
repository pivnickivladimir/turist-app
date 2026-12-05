package com.pasijans.turist.entity;

import java.util.EnumSet;
import java.util.Set;

import com.pasijans.turist.entity.enums.Uloga;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Nalog za prijavu. Uloge su skup: svako je TURISTA, a moze biti i PONUDJAC (posle odobrenog zahteva) i ADMIN.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "korisnik")
public class Korisnik extends BaseEntity {

	@Column(nullable = false, unique = true, length = 180)
	private String email;

	/** BCrypt hes, nikad obicna lozinka. */
	@Column(nullable = false, length = 100)
	private String lozinka;

	@Column(nullable = false, length = 100)
	private String ime;

	/** Obavezno pri registraciji; nalozi napravljeni pre ovog polja ga nemaju (null) dok ga ne dopune u profilu. */
	@Column(length = 100)
	private String prezime;

	/** Opciono. */
	@Column(length = 30)
	private String telefon;

	/** "Ime Prezime", ili samo ime ako prezime nije uneto. */
	public String punoIme() {
		return prezime == null || prezime.isBlank() ? ime : ime + " " + prezime;
	}

	/** Ucitava se odmah: treba pri svakom zasticenom zahtevu (provera prava). */
	@ElementCollection(fetch = FetchType.EAGER)
	@CollectionTable(name = "korisnik_uloga", joinColumns = @JoinColumn(name = "korisnik_id"))
	@Enumerated(EnumType.STRING)
	@Column(name = "uloga", nullable = false, length = 20)
	private Set<Uloga> uloge = EnumSet.of(Uloga.TURISTA);

	public boolean ima(Uloga uloga) {
		return uloge.contains(uloga);
	}

	public void dodajUlogu(Uloga uloga) {
		uloge.add(uloga);
	}
}
