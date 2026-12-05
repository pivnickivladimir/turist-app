package com.pasijans.turist.exception;

import java.util.Map;

/**
 * 400 sa porukama po poljima ({@code fieldErrors}), za provere koje ne mogu da stanu u anotacije
 * (npr. fajlovi, zavisnost polja jedno od drugog, postojanje grada).
 */
public class ValidacijaException extends RuntimeException {

	private final Map<String, String> polja;

	public ValidacijaException(Map<String, String> polja) {
		super("Proverite unete podatke.");
		this.polja = Map.copyOf(polja);
	}

	public Map<String, String> getPolja() {
		return polja;
	}
}
