package com.pasijans.turist.service;

import java.util.EnumSet;
import java.util.List;
import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pasijans.turist.config.PripremaNaloga;
import com.pasijans.turist.dto.ApiDto.KorisnikDto;
import com.pasijans.turist.dto.ApiDto.PrijavaDto;
import com.pasijans.turist.dto.ZahtevDto.PrijavaZahtev;
import com.pasijans.turist.dto.ZahtevDto.RegistracijaZahtev;
import com.pasijans.turist.entity.Korisnik;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.entity.enums.Uloga;
import com.pasijans.turist.exception.KonfliktException;
import com.pasijans.turist.exception.NeovlascenException;
import com.pasijans.turist.repository.KorisnikRepository;
import com.pasijans.turist.repository.PonudjacRepository;
import com.pasijans.turist.security.JwtServis;

/**
 * Registracija, prijava i trenutno prijavljeni korisnik (docs/API.md, "Nalozi i prijava").
 */
@Service
@Transactional(readOnly = true)
public class AuthService {

	private static final String POGRESNA_PRIJAVA = "Pogrešan email ili lozinka.";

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
		Korisnik k = korisnici.findById(korisnikId)
				.orElseThrow(() -> new NeovlascenException("Nalog više ne postoji. Prijavite se ponovo."));
		return korisnik(k);
	}

	private PrijavaDto odgovor(Korisnik k) {
		return new PrijavaDto(jwt.izdaj(k), korisnik(k));
	}

	private KorisnikDto korisnik(Korisnik k) {
		String ponudjac = ponudjaci.findByKorisnikId(k.getId()).map(Ponudjac::getSlug).orElse(null);
		// Redosled kao u enum-u: TURISTA, PONUDJAC, ADMIN.
		List<String> uloge = k.getUloge().stream().sorted().map(Uloga::name).toList();
		return new KorisnikDto(k.getId(), k.getIme(), k.getEmail(), uloge, ponudjac,
				zahtevi.statusPoslednjeg(k.getId()));
	}
}
