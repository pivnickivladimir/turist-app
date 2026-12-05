package com.pasijans.turist.exception;

/** Prijavljeni korisnik nema pravo na ovaj resurs (npr. tudja usluga): 403. */
public class ZabranjenoException extends RuntimeException {

	public ZabranjenoException(String message) {
		super(message);
	}
}
