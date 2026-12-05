package com.pasijans.turist.service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pasijans.turist.config.PripremaNaloga;
import com.pasijans.turist.dto.ApiDto.KorisnikDto;
import com.pasijans.turist.dto.ApiDto.PrijavaDto;
import com.pasijans.turist.dto.ZahtevDto.LozinkaZahtev;
import com.pasijans.turist.dto.ZahtevDto.PrijavaZahtev;
import com.pasijans.turist.dto.ZahtevDto.ProfilZahtev;
import com.pasijans.turist.dto.ZahtevDto.RegistracijaZahtev;
import com.pasijans.turist.entity.Korisnik;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.entity.enums.Uloga;
import com.pasijans.turist.exception.KonfliktException;
import com.pasijans.turist.exception.NeovlascenException;
import com.pasijans.turist.exception.ValidacijaException;
import com.pasijans.turist.repository.KorisnikRepository;
import com.pasijans.turist.repository.PonudjacRepository;
import com.pasijans.turist.security.JwtServis;

/**
 * Registracija, prijava, trenutno prijavljeni korisnik i izmena profila (docs/API.md, "Nalozi i prijava").
 */
@Service
@Transactional(readOnly = true)
public class AuthService {

	private static final String POGRESNA_PRIJAVA = "Pogrešan email ili lozinka.";
	private static final ZoneId ZONA = ZoneId.of("Europe/Belgrade");

	private final KorisnikRepository korisnici;
	private final PonudjacRepository ponudjaci;
	private final PasswordEncoder passwordEncoder;
	private final JwtServis jwt;
	private final ZahtevPonudjacaService zahtevi;
	private final PripremaNaloga priprema;
	/** Hes koji se proverava kad email ne postoji, da odgovor traje isto i ne otkriva koji email postoji. */
	private final String lazniHes;

	public AuthService(KorisnikRepository korisnici, PonudjacRepository ponudjaci, PasswordEncoder passwordEncoder,
			JwtServis jwt, ZahtevPonudjacaService zahtevi, PripremaNaloga priprema) {
		this.korisnici = korisnici;
		this.ponudjaci = ponudjaci;
		this.passwordEncoder = passwordEncoder;
		this.jwt = jwt;
		this.zahtevi = zahtevi;
		this.priprema = priprema;
		this.lazniHes = passwordEncoder.encode("lazna-lozinka-za-jednako-vreme");
	}

	@Transactional
	public PrijavaDto registracija(RegistracijaZahtev z) {
		String email = z.email().trim().toLowerCase(Locale.ROOT);
		if (korisnici.existsByEmailIgnoreCase(email)) {
			throw new KonfliktException("email", "Nalog sa ovim emailom već postoji.");
		}
		Korisnik k = new Korisnik();
		k.setIme(z.ime().trim());
		k.setPrezime(z.prezime().trim());
		k.setTelefon(telefon(z.telefon()));
		k.setEmail(email);
		k.setLozinka(passwordEncoder.encode(z.lozinka()));
		k.setUloge(priprema.jeAdminEmail(email) ? EnumSet.of(Uloga.TURISTA, Uloga.ADMIN) : EnumSet.of(Uloga.TURISTA));
		korisnici.save(k);
		return odgovor(k);
	}

	public PrijavaDto prijava(PrijavaZahtev z) {
		Korisnik k = korisnici.findByEmailIgnoreCase(z.email().trim()).orElse(null);
		boolean ispravna = passwordEncoder.matches(z.lozinka(), k == null ? lazniHes : k.getLozinka());
		if (k == null || !ispravna) {
			throw new NeovlascenException(POGRESNA_PRIJAVA);
		}
		return odgovor(k);
	}

	/** Korisnik iz tokena; ako nalog u medjuvremenu vise ne postoji, 401. */
	public KorisnikDto ja(Long korisnikId) {
		return korisnik(nalog(korisnikId));
	}

	/** Ime, prezime i telefon. Email i uloge se ovde ne menjaju. */
	@Transactional
	public KorisnikDto izmeniProfil(Long korisnikId, ProfilZahtev z) {
		Korisnik k = nalog(korisnikId);
		k.setIme(z.ime().trim());
		k.setPrezime(z.prezime().trim());
		k.setTelefon(telefon(z.telefon()));
		return korisnik(k);
	}

	/** Nova lozinka uz proveru trenutne. Token ostaje vazeci. */
	@Transactional
	public void promeniLozinku(Long korisnikId, LozinkaZahtev z) {
		Korisnik k = nalog(korisnikId);
		if (!passwordEncoder.matches(z.trenutna(), k.getLozinka())) {
			throw new ValidacijaException(Map.of("trenutna", "Trenutna lozinka nije tačna."));
		}
		k.setLozinka(passwordEncoder.encode(z.nova()));
	}

	private Korisnik nalog(Long korisnikId) {
		return korisnici.findById(korisnikId)
				.orElseThrow(() -> new NeovlascenException("Nalog više ne postoji. Prijavite se ponovo."));
	}

	/** Prazan telefon se cuva kao null; visestruki razmaci se skupljaju u jedan. */
	private static String telefon(String t) {
		if (t == null || t.isBlank()) {
			return null;
		}
		return t.trim().replaceAll("\\s+", " ");
	}

	private PrijavaDto odgovor(Korisnik k) {
		return new PrijavaDto(jwt.izdaj(k), korisnik(k));
	}

	private KorisnikDto korisnik(Korisnik k) {
		String ponudjac = ponudjaci.findByKorisnikId(k.getId()).map(Ponudjac::getSlug).orElse(null);
		// Redosled kao u enum-u: TURISTA, PONUDJAC, ADMIN.
		List<String> uloge = k.getUloge().stream().sorted().map(Uloga::name).toList();
		LocalDate clanOd = k.getCreatedAt() == null ? null : LocalDate.ofInstant(k.getCreatedAt(), ZONA);
		return new KorisnikDto(k.getId(), k.getIme(), k.getPrezime(), k.getEmail(), k.getTelefon(), uloge, ponudjac,
				zahtevi.statusPoslednjeg(k.getId()), clanOd);
	}
}
