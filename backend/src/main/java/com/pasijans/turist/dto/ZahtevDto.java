package com.pasijans.turist.dto;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Tela zahteva (POST/PUT) iz docs/API.md, sa validacijom. Poruke idu frontendu u {@code fieldErrors}.
 */
public final class ZahtevDto {

	private ZahtevDto() {
	}

	/** Telefon je opcion: prazan ili cifre sa razmacima, "/", "-", zagradama i "+" na pocetku. */
	static final String TELEFON = "^$|^\\+?[0-9][0-9 ()/-]{5,24}$";
	static final String PORUKA_TELEFON = "Unesite ispravan broj telefona (npr. +381 64 123 4567).";

	/** POST /api/auth/registracija */
	public record RegistracijaZahtev(
			@NotBlank(message = "Unesite ime.")
			@Size(min = 2, max = 100, message = "Ime mora imati od 2 do 100 znakova.")
			String ime,

			@NotBlank(message = "Unesite prezime.")
			@Size(max = 100, message = "Prezime može imati najviše 100 znakova.")
			String prezime,

			@Pattern(regexp = TELEFON, message = PORUKA_TELEFON)
			String telefon,

			@NotBlank(message = "Unesite email.")
			@Email(message = "Unesite ispravan email.")
			@Size(max = 180, message = "Email je predugačak.")
			String email,

			// BCrypt koristi najviše 72 bajta lozinke, pa duže ne primamo.
			@NotBlank(message = "Unesite lozinku.")
			@Size(min = 8, max = 72, message = "Lozinka mora imati od 8 do 72 znaka.")
			String lozinka) {
	}

	/** PUT /api/auth/ja: izmena profila. Email se (za sada) ne menja. */
	public record ProfilZahtev(
			@NotBlank(message = "Unesite ime.")
			@Size(min = 2, max = 100, message = "Ime mora imati od 2 do 100 znakova.")
			String ime,

			@NotBlank(message = "Unesite prezime.")
			@Size(max = 100, message = "Prezime može imati najviše 100 znakova.")
			String prezime,

			@Pattern(regexp = TELEFON, message = PORUKA_TELEFON)
			String telefon) {
	}

	/** PUT /api/auth/ja/lozinka */
	public record LozinkaZahtev(
			@NotBlank(message = "Unesite trenutnu lozinku.")
			String trenutna,

			@NotBlank(message = "Unesite novu lozinku.")
			@Size(min = 8, max = 72, message = "Lozinka mora imati od 8 do 72 znaka.")
			String nova) {
	}

	/** POST /api/auth/prijava */
	public record PrijavaZahtev(
			@NotBlank(message = "Unesite email.")
			String email,

			@NotBlank(message = "Unesite lozinku.")
			String lozinka) {
	}

	/**
	 * Deo "podaci" u POST /api/ja/zahtev-ponudjaca (multipart). Fajlovi su posebni delovi zahteva.
	 * Polja firme proverava servis (obavezna su samo za pravno lice).
	 */
	public record ZahtevPonudjacaZahtev(
			@NotBlank(message = "Unesite ime za prikaz.")
			@Size(min = 2, max = 100, message = "Ime mora imati od 2 do 100 znakova.")
			String ime,

			@NotBlank(message = "Izaberite grad.")
			String grad,

			@Size(max = 120, message = "Najviše 120 znakova.")
			String uloga,

			@NotBlank(message = "Napišite nešto o sebi.")
			@Size(max = 2000, message = "Najviše 2000 znakova.")
			String opis,

			@NotEmpty(message = "Navedite bar jedan jezik.")
			@Size(max = 10, message = "Najviše 10 jezika.")
			List<@NotBlank(message = "Jezik ne sme biti prazan.") @Size(max = 50, message = "Najviše 50 znakova.") String> jezici,

			boolean pravnoLice,

			@Size(max = 200, message = "Najviše 200 znakova.")
			String nazivFirme,

			@Pattern(regexp = "\\d{9}", message = "PIB ima tačno 9 cifara.")
			String pib,

			@Pattern(regexp = "\\d{8}", message = "Matični broj ima tačno 8 cifara.")
			String maticniBroj,

			@NotNull(message = "Unesite datum izdavanja uverenja.")
			@PastOrPresent(message = "Datum ne može biti u budućnosti.")
			LocalDate uverenjeIzdato,

			@NotBlank(message = "Nedostaje verzija ugovora.")
			String ugovorVerzija,

			@AssertTrue(message = "Morate pročitati i prihvatiti ugovor.")
			boolean ugovorPrihvacen) {
	}

	/** POST /api/admin/zahtevi/{id}/odbij */
	public record OdbijanjeZahtev(
			@NotBlank(message = "Napišite razlog odbijanja.")
			@Size(max = 500, message = "Najviše 500 znakova.")
			String razlog) {
	}
}
