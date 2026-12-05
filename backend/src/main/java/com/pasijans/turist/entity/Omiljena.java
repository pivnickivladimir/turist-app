package com.pasijans.turist.entity;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Usluga koju korisnik prati ("omiljena", srce na kartici). Jedan red po paru korisnik-usluga;
 * {@code createdAt} je vreme dodavanja. Brise se sama kad se obrise usluga ili nalog (ON DELETE CASCADE).
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "omiljena", uniqueConstraints = @UniqueConstraint(columnNames = { "korisnik_id", "usluga_id" }))
public class Omiljena extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "korisnik_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private Korisnik korisnik;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "usluga_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private Usluga usluga;

	public Omiljena(Korisnik korisnik, Usluga usluga) {
		this.korisnik = korisnik;
		this.usluga = usluga;
	}
}
