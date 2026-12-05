package com.pasijans.turist.entity.enums;

/**
 * Uloge korisnika. Jedan korisnik moze imati vise uloga (Korisnik.uloge):
 * svako je TURISTA, PONUDJAC se dodaje kad admin odobri zahtev ponudjaca, ADMIN odobrava zahteve.
 */
public enum Uloga {
	TURISTA,
	PONUDJAC,
	ADMIN
}
