package com.pasijans.turist.exception;

/**
 * 401: pogresan email ili lozinka, ili nalog iz tokena vise ne postoji.
 */
public class NeovlascenException extends RuntimeException {

	public NeovlascenException(String message) {
		super(message);
	}
}
