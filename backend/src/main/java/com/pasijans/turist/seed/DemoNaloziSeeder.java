package com.pasijans.turist.seed;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.pasijans.turist.entity.Grad;
import com.pasijans.turist.entity.Korisnik;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.entity.enums.Uloga;
import com.pasijans.turist.repository.GradRepository;
import com.pasijans.turist.repository.KorisnikRepository;
import com.pasijans.turist.repository.PonudjacRepository;
import com.pasijans.turist.util.Slug;

/**
 * Tri demo naloga za prezentaciju toka (docs/DEMO-NALOZI.md): turista, ponudjac (sa odobrenim profilom)
 * i admin. Pravi ih pri pokretanju ako ne postoje; postojecem nalogu samo dopuni uloge i profil ponudjaca,
 * lozinku ne menja. Iskljucuje se sa app.demo-nalozi.ucitaj=false (DEMO_NALOZI=false): OBAVEZNO pre produkcije,
 * jer su lozinke javne.
 */
@Component
@Order(4)
@ConditionalOnBooleanProperty("app.demo-nalozi.ucitaj")
public class DemoNaloziSeeder implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(DemoNaloziSeeder.class);

	static final String TURISTA = "turista@kapija.test";
	static final String PONUDJAC = "ponudjac@kapija.test";
	static final String ADMIN = "admin@kapija.test";

	private final KorisnikRepository korisnici;
	private final PonudjacRepository ponudjaci;
	private final GradRepository gradovi;
	private final PasswordEncoder passwordEncoder;
	private final String lozinka;

	public DemoNaloziSeeder(KorisnikRepository korisnici, PonudjacRepository ponudjaci, GradRepository gradovi,
			PasswordEncoder passwordEncoder, @Value("${app.demo-nalozi.lozinka}") String lozinka) {
		this.korisnici = korisnici;
		this.ponudjaci = ponudjaci;
		this.gradovi = gradovi;
		this.passwordEncoder = passwordEncoder;
		this.lozinka = lozinka;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		nalog(TURISTA, "Nikola", "Jovanović", "+381 64 111 2233");
		Korisnik ponudjac = nalog(PONUDJAC, "Jovana", "Petrović", "+381 63 444 5566");
		ponudjac.dodajUlogu(Uloga.PONUDJAC);
		profilPonudjaca(ponudjac);
		nalog(ADMIN, "Admin", "Kapija", null).dodajUlogu(Uloga.ADMIN);
		log.warn("Demo nalozi su ukljuceni ({}, {}, {}). Pre produkcije postaviti DEMO_NALOZI=false.",
				TURISTA, PONUDJAC, ADMIN);
	}

	private Korisnik nalog(String email, String ime, String prezime, String telefon) {
		return korisnici.findByEmailIgnoreCase(email).orElseGet(() -> {
			Korisnik k = new Korisnik();
			k.setEmail(email.toLowerCase(Locale.ROOT));
			k.setIme(ime);
			k.setPrezime(prezime);
			k.setTelefon(telefon);
			k.setLozinka(passwordEncoder.encode(lozinka));
			log.info("Napravljen demo nalog {}", email);
			return korisnici.save(k);
		});
	}

	/** Odobren profil ponudjaca (kao da je admin vec odobrio zahtev), da bi odmah mogao da dodaje usluge. */
	private void profilPonudjaca(Korisnik k) {
		if (ponudjaci.findByKorisnikId(k.getId()).isPresent()) {
			return;
		}
		Grad beograd = gradovi.findBySlug("beograd").orElse(null);
		if (beograd == null) {
			log.warn("Demo ponudjac nema profil: u bazi nema grada 'beograd'.");
			return;
		}
		Ponudjac p = new Ponudjac();
		p.setKorisnik(k);
		p.setSlug(Slug.jedinstven("Jovana Petrović", "ponudjac", ponudjaci::existsBySlug));
		p.setIme("Jovana Petrović");
		p.setGrad(beograd);
		p.setZanimanje("Lokalni vodič");
		p.setOpis("Rođena Beograđanka i licencirani vodič. Vodim šetnje kroz istoriju grada i izlete u prirodu.");
		p.setJezici(new ArrayList<>(List.of("srpski", "engleski")));
		p.setVerifikovan(true);
		p.setBoja("#7a4cc2");
		ponudjaci.save(p);
		log.info("Napravljen profil demo ponudjaca {}", p.getSlug());
	}
}
