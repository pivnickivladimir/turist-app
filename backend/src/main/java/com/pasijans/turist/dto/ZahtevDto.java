package com.pasijans.turist.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Tela zahteva (POST/PUT) iz docs/API.md, sa validacijom. Poruke idu frontendu u {@code fieldErrors}.
 */
public final class ZahtevDto {

	private ZahtevDto() {
	}

	/** POST /api/auth/registracija */
	public record RegistracijaZahtev(
			@NotBlank(message = "Unesite ime.")
			@Size(min = 2, max = 100, message = "Ime mora imati od 2 do 100 znakova.")
			String ime,

			@NotBlank(message = "Unesite email.")
			@Email(message = "Unesite ispravan email.")
			@Size(max = 180, message = "Email je predugačak.")
			String email,

			// BCrypt koristi najviše 72 bajta lozinke, pa duže ne primamo.
			@NotBlank(message = "Unesite lozinku.")
			@Size(min = 8, max = 72, message = "Lozinka mora imati od 8 do 72 znaka.")
			String lozinka) {
	}

	/** POST /api/auth/prijava */
	public record PrijavaZahtev(
			@NotBlank(message = "Unesite email.")
			String email,

			@NotBlank(message = "Unesite lozinku.")
			String lozinka) {
	}
}
