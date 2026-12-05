package com.pasijans.turist.exception;

/**
 * 409: zahtev je u sukobu sa postojecim podacima (npr. email je vec zauzet).
 * Ako je {@code polje} zadato, poruka se vraca i u {@code fieldErrors} pod tim kljucem.
 */
public class KonfliktException extends RuntimeException {

	private final String polje;

	public KonfliktException(String message) {
		this(null, message);
	}

	public KonfliktException(String polje, String message) {
		super(message);
		this.polje = polje;
	}

	public String getPolje() {
		return polje;
	}
}
