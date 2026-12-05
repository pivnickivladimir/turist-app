package com.pasijans.turist.dto;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/**
 * Oblici JSON odgovora javnog API-ja, tacno po docs/API.md.
 * Nazivi polja prate ugovor sa frontendom, pa se ponegde razlikuju od entiteta
 * (npr. Grad.wikiNaslov -> "wiki", Ponudjac.zanimanje -> "uloga", Kategorija.slug -> "id").
 */
public final class ApiDto {

	private ApiDto() {
	}

	public record GradDto(Long id, String slug, String naziv, String wiki, Double lat, Double lng) {
	}

	/** {@code id} je kratak kod kategorije (npr. "priroda"), ne id iz baze. */
	public record KategorijaDto(String id, String naziv, String jednina, String ikona) {
	}

	/** Prosek i broj recenzija; prosek je 0 kada recenzija nema. */
	public record OcenaDto(double prosek, long broj) {

		public static final OcenaDto NEMA = new OcenaDto(0, 0);

		public static OcenaDto of(Double prosek, Long broj) {
			if (broj == null || broj == 0 || prosek == null) {
				return NEMA;
			}
			double zaokruzen = BigDecimal.valueOf(prosek).setScale(2, RoundingMode.HALF_UP).doubleValue();
			return new OcenaDto(zaokruzen, broj);
		}
	}

	/** Ceo ponudjac (profil i detalj usluge). */
	public record PonudjacDto(Long id, String slug, String ime, String grad, String uloga, String opis,
			List<String> jezici, Integer clanOd, boolean verifikovan, String boja, OcenaDto ocena) {
	}

	/** Ponudjac ugnezden u kartici usluge. */
	public record PonudjacKratkoDto(String slug, String ime, String boja, boolean verifikovan) {
	}

	/**
	 * @param vrednost ceo broj (3) ili decimalan (3.5)
	 * @param jedinica "h" | "dan" | "noc"
	 */
	public record TrajanjeDto(Number vrednost, String jedinica, boolean minimum) {
	}

	/**
	 * @param iznos RSD, ceo broj
	 * @param po    "osoba" | "grupa" | "noc"
	 */
	public record CenaDto(String oznaka, int min, int max, long iznos, String po) {
	}

	public record SlikaDto(String url, String autor, String licenca, String izvor) {
	}

	public record RecenzijaDto(Long id, String autor, String zemlja, LocalDate datum, int ocena, String tekst,
			List<SlikaDto> slike) {
	}

	/** Kratak oblik usluge za kartice (GET /api/usluge); slike sadrze samo naslovnu. */
	public record UslugaKratkoDto(Long id, String slug, String naziv, String kategorija, String grad,
			PonudjacKratkoDto ponudjac, String kratakOpis, TrajanjeDto trajanje, List<CenaDto> cene,
			List<SlikaDto> slike, OcenaDto ocena) {
	}

	/** Pun oblik usluge (GET /api/usluge/{slug}): ceo ponudjac, sve slike, opis, ukljuceno, recenzije. */
	public record UslugaDto(Long id, String slug, String naziv, String kategorija, String grad,
			PonudjacDto ponudjac, String kratakOpis, TrajanjeDto trajanje, List<CenaDto> cene,
			List<SlikaDto> slike, OcenaDto ocena, List<String> opis, List<String> ukljuceno,
			List<RecenzijaDto> recenzije) {
	}

	/**
	 * Usluga u panelu ponudjaca i u listi za admina (GET /api/ja/usluge, GET /api/admin/usluge).
	 * Kao kartica, ali sa statusom; slike sadrze samo naslovnu.
	 *
	 * @param status    "NA_CEKANJU" | "ODOBRENA" | "ODBIJENA"
	 * @param izmenjeno poslednja izmena (slanje na odobrenje)
	 */
	public record UslugaPonudjacaKratkoDto(Long id, String slug, String naziv, String kategorija, String grad,
			PonudjacKratkoDto ponudjac, String kratakOpis, List<CenaDto> cene, List<SlikaDto> slike, String status,
			String razlogOdbijanja, Instant izmenjeno) {
	}

	/**
	 * Cela usluga za izmenu (ponudjac) i pregled pre odobrenja (admin): sva polja iz forme, status i sve slike.
	 */
	public record UslugaPonudjacaDto(Long id, String slug, String naziv, String kategorija, String grad,
			PonudjacKratkoDto ponudjac, String kratakOpis, List<String> opis, TrajanjeDto trajanje,
			List<String> ukljuceno, List<CenaDto> cene, List<SlikaDto> slike, String status, String razlogOdbijanja,
			Instant izmenjeno, Instant odluceno) {
	}

	/**
	 * Prijavljeni korisnik (GET /api/auth/ja). Lozinka se nikad ne vraca.
	 *
	 * @param prezime         null za stare naloge dok ga ne dopune
	 * @param telefon         opciono, null ako nije unet
	 * @param uloge           npr. ["TURISTA"], ["TURISTA", "PONUDJAC"], ["TURISTA", "ADMIN"]
	 * @param ponudjac        slug profila ponudjaca, ili null ako korisnik jos nije ponudjac
	 * @param zahtevPonudjaca status poslednjeg zahteva ("NA_CEKANJU" | "ODOBREN" | "ODBIJEN"), ili null
	 * @param clanOd          datum registracije
	 */
	public record KorisnikDto(Long id, String ime, String prezime, String email, String telefon, List<String> uloge,
			String ponudjac, String zahtevPonudjaca, LocalDate clanOd) {
	}

	/** Odgovor prijave i registracije. */
	public record PrijavaDto(String token, KorisnikDto korisnik) {
	}

	/** Ugovor koji davalac usluga prihvata (GET /api/ugovor-ponudjaca). */
	public record UgovorDto(String verzija, String naslov, List<String> pasusi) {
	}

	/** Korisnik koji je poslao zahtev (za admina). {@code ime} je puno ime ("Ime Prezime"). */
	public record KorisnikKratkoDto(Long id, String ime, String email) {
	}

	/**
	 * Dokument uz zahtev; sam fajl: GET /api/admin/zahtevi/{id}/dokumenti/{dokumentId}.
	 *
	 * @param tip "LICNA_KARTA" | "UVERENJE_O_NEKAZNJAVANJU" | "IZVOD_APR"
	 */
	public record DokumentDto(Long id, String tip, String naziv, String vrsta, long velicina) {
	}

	/** Zahtev ponudjaca, ceo (korisnik vidi svoj, admin svaki). Dokumenti su prazni posle odluke. */
	public record ZahtevPonudjacaDto(Long id, String status, String ime, String grad, String uloga, String opis,
			List<String> jezici, boolean pravnoLice, String nazivFirme, String pib, String maticniBroj,
			LocalDate uverenjeIzdato, String ugovorVerzija, Instant ugovorPrihvacen, Instant poslato,
			Instant odluceno, String razlogOdbijanja, KorisnikKratkoDto korisnik, List<DokumentDto> dokumenti) {
	}

	/** Red u listi zahteva za admina. */
	public record ZahtevPonudjacaKratkoDto(Long id, String status, String ime, String grad, boolean pravnoLice,
			KorisnikKratkoDto korisnik, Instant poslato, Instant odluceno) {
	}

	/**
	 * Usluga u rezervaciji. {@code slug}, {@code grad}, {@code kategorija} i {@code slika} su null ako je usluga
	 * obrisana; {@code naziv} je sacuvan pri slanju zahteva.
	 */
	public record RezervisanaUslugaDto(String slug, String naziv, String grad, String kategorija, SlikaDto slika) {
	}

	/** Kontakt turiste (vidi ga ponudjac). {@code ime} je puno ime. */
	public record KontaktDto(String ime, String email, String telefon) {
	}

	/**
	 * Rezervacija (turista vidi svoje, ponudjac zahteve za svoje usluge). Iznosi su u dinarima.
	 *
	 * @param status      "NA_CEKANJU" | "PRIHVACENA" | "PLACENA" | "ODBIJENA" | "OTKAZANA"
	 * @param stepen      oznaka cenovnog stepena koji vazi za broj osoba
	 * @param cenaStepena cena tog stepena, {@code po} kao u cenama usluge ("osoba" | "grupa" | "noc")
	 * @param ukupno      iznos za placanje
	 */
	public record RezervacijaDto(Long id, String status, RezervisanaUslugaDto usluga, PonudjacKratkoDto ponudjac,
			KontaktDto turista, LocalDate datum, int brojOsoba, String napomena, String stepen, long cenaStepena,
			String po, long ukupno, String razlogOdbijanja, Instant poslato, Instant odluceno, Instant placeno,
			String placanjeRef) {
	}

	/**
	 * Promocija usluge (ponudjac vidi svoje, admin sve). Cena je u dinarima.
	 *
	 * @param status "NA_CEKANJU" | "AKTIVNA" | "ISTEKLA" | "ODBIJENA" | "OTKAZANA"
	 * @param tip    "lista" | "grad"
	 * @param poziv  poziv na broj za uplatu, npr. "PROMO-000012"
	 * @param usluga isti oblik kao usluga u rezervaciji
	 */
	public record PromocijaDto(Long id, String status, String tip, int dana, long cena, String poziv,
			RezervisanaUslugaDto usluga, PonudjacKratkoDto ponudjac, Instant poslato, Instant pocetak, Instant kraj,
			String razlogOdbijanja) {
	}

	/** Jedna stavka cenika za uslugu: koliko kosta i koliko mesta je sada slobodno. */
	public record OpcijaPromocijeDto(String tip, int dana, long cena, int mesta, long slobodno) {
	}

	/** Cenik za uslugu ponudjaca i njene dosadasnje promocije. */
	public record PonudaPromocijeDto(RezervisanaUslugaDto usluga, List<OpcijaPromocijeDto> opcije,
			List<PromocijaDto> promocije) {
	}

	/** Promovisane usluge u gradu (GET /api/promocije?grad=), nasumicnim redom. */
	public record PromovisaneDto(List<UslugaKratkoDto> preporuceno, List<UslugaKratkoDto> lista) {
	}
}
