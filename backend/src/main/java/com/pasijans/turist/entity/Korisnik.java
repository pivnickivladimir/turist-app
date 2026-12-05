package com.pasijans.turist.entity;

import com.pasijans.turist.entity.enums.Uloga;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Nalog za prijavu (turista ili admin). Ponudjac je korisnik koji ima profil ponudjaca.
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

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private Uloga uloga = Uloga.TURISTA;
}
