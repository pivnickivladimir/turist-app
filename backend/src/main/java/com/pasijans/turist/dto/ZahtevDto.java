package com.pasijans.turist.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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

	/** POST /api/admin/zahtevi/{id}/odbij i POST /api/admin/usluge/{slug}/odbij */
	public record OdbijanjeZahtev(
			@NotBlank(message = "Napišite razlog odbijanja.")
			@Size(max = 500, message = "Najviše 500 znakova.")
			String razlog) {
	}

	/**
	 * POST /api/ja/usluge i PUT /api/ja/usluge/{slug}. Postojanje kategorije i grada i to da se cenovni stepeni
	 * ne preklapaju proverava servis.
	 */
	public record UslugaZahtev(
			@NotBlank(message = "Unesite naziv usluge.")
			@Size(min = 5, max = 150, message = "Naziv mora imati od 5 do 150 znakova.")
			String naziv,

			@NotBlank(message = "Izaberite kategoriju.")
			String kategorija,

			@NotBlank(message = "Izaberite grad.")
			String grad,

			@NotBlank(message = "Unesite kratak opis.")
			@Size(min = 20, max = 300, message = "Kratak opis mora imati od 20 do 300 znakova.")
			String kratakOpis,

			@NotEmpty(message = "Napišite opis usluge.")
			@Size(max = 20, message = "Najviše 20 pasusa.")
			List<@NotBlank(message = "Pasus ne sme biti prazan.") @Size(max = 3000, message = "Pasus može imati najviše 3000 znakova.") String> opis,

			@NotNull(message = "Unesite trajanje.")
			@Valid
			TrajanjeZahtev trajanje,

			@Size(max = 20, message = "Najviše 20 stavki.")
			List<@NotBlank(message = "Stavka ne sme biti prazna.") @Size(max = 200, message = "Stavka može imati najviše 200 znakova.") String> ukljuceno,

			@NotEmpty(message = "Dodajte bar jedan cenovni stepen.")
			@Size(max = 10, message = "Najviše 10 cenovnih stepeni.")
			@Valid
			List<CenaZahtev> cene) {
	}

	/** Trajanje: vrednost u satima, danima ili nocima, najvise jedna decimala (2.5). */
	public record TrajanjeZahtev(
			@NotNull(message = "Unesite trajanje.")
			@DecimalMin(value = "0.5", message = "Trajanje mora biti najmanje 0,5.")
			@DecimalMax(value = "999", message = "Trajanje je predugo.")
			@Digits(integer = 3, fraction = 1, message = "Najviše jedna decimala (npr. 2,5).")
			BigDecimal vrednost,

			@NotBlank(message = "Izaberite jedinicu.")
			@Pattern(regexp = "h|dan|noc", message = "Jedinica mora biti h, dan ili noc.")
			String jedinica,

			// Izostavljeno = false.
			Boolean minimum) {
	}

	/** Cenovni stepen: za koliko ljudi vazi (od-do, ukljucivo) i iznos u RSD. */
	public record CenaZahtev(
			@NotBlank(message = "Unesite oznaku (npr. 2–5 osoba).")
			@Size(max = 60, message = "Oznaka može imati najviše 60 znakova.")
			String oznaka,

			@NotNull(message = "Unesite od koliko osoba.")
			@Min(value = 1, message = "Najmanje 1.")
			@Max(value = 500, message = "Najviše 500.")
			Integer min,

			@NotNull(message = "Unesite do koliko osoba.")
			@Min(value = 1, message = "Najmanje 1.")
			@Max(value = 500, message = "Najviše 500.")
			Integer max,

			@NotNull(message = "Unesite cenu.")
			@Min(value = 1, message = "Cena mora biti veća od 0.")
			@Max(value = 10_000_000, message = "Cena je prevelika.")
			Long iznos,

			@NotBlank(message = "Izaberite način obračuna.")
			@Pattern(regexp = "osoba|grupa|noc", message = "Obračun mora biti osoba, grupa ili noc.")
			String po) {
	}

	/** POST /api/ja/rezervacije. Da je datum od sutra i da broj osoba odgovara cenama proverava servis. */
	public record RezervacijaZahtev(
			@NotBlank(message = "Izaberite uslugu.")
			String usluga,

			@NotNull(message = "Izaberite datum.")
			LocalDate datum,

			@NotNull(message = "Unesite broj osoba.")
			@Min(value = 1, message = "Najmanje 1 osoba.")
			@Max(value = 1000, message = "Prevelik broj osoba.")
			Integer brojOsoba,

			@Size(max = 500, message = "Najviše 500 znakova.")
			String napomena) {
	}

	/** POST /api/ja/ponudjac/promocije. Trajanje (7 ili 30 dana) i vlasnistvo usluge proverava servis. */
	public record PromocijaZahtev(
			@NotBlank(message = "Izaberite uslugu.")
			String usluga,

			@NotBlank(message = "Izaberite vrstu promocije.")
			@Pattern(regexp = "lista|grad", message = "Vrsta promocije je \"lista\" ili \"grad\".")
			String tip,

			@NotNull(message = "Izaberite trajanje.")
			Integer dana) {
	}
}
