package com.pasijans.turist.config;

import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.pasijans.turist.entity.enums.Uloga;
import com.pasijans.turist.repository.KorisnikRepository;

/**
 * Pri pokretanju:
 * <ol>
 * <li>Jednokratna migracija: stara kolona {@code korisnik.uloga} (jedna uloga) prelazi u tabelu
 * {@code korisnik_uloga} (skup uloga). Hibernate ({@code ddl-auto=update}) ne brise kolone sam, a stara
 * kolona je NOT NULL, pa bi bez ovoga registracija pucala.</li>
 * <li>Nalog sa emailom iz {@code ADMIN_EMAIL} dobija ulogu ADMIN (ako postoji; inace pri registraciji).</li>
 * </ol>
 */
@Component
@Order(0)
public class PripremaNaloga implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(PripremaNaloga.class);

	private final JdbcTemplate jdbc;
	private final KorisnikRepository korisnici;
	private final String adminEmail;

	public PripremaNaloga(JdbcTemplate jdbc, KorisnikRepository korisnici,
			@Value("${app.admin-email:}") String adminEmail) {
		this.jdbc = jdbc;
		this.korisnici = korisnici;
		this.adminEmail = adminEmail.trim().toLowerCase(Locale.ROOT);
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		migrirajStaruKolonuUloga();
		postaviAdmina();
	}

	private void migrirajStaruKolonuUloga() {
		Integer postoji = jdbc.queryForObject("""
				select count(*) from information_schema.columns
				where table_schema = database() and table_name = 'korisnik' and column_name = 'uloga'
				""", Integer.class);
		if (postoji == null || postoji == 0) {
			return;
		}
		jdbc.update("""
				insert ignore into korisnik_uloga (korisnik_id, uloga)
				select id, 'TURISTA' from korisnik
				""");
		jdbc.update("""
				insert ignore into korisnik_uloga (korisnik_id, uloga)
				select id, uloga from korisnik where uloga = 'ADMIN'
				""");
		jdbc.execute("alter table korisnik drop column uloga");
		log.info("Migracija: kolona korisnik.uloga prebacena u tabelu korisnik_uloga.");
	}

	private void postaviAdmina() {
		if (adminEmail.isEmpty()) {
			return;
		}
		korisnici.findByEmailIgnoreCase(adminEmail).ifPresent(k -> {
			if (!k.ima(Uloga.ADMIN)) {
				k.dodajUlogu(Uloga.ADMIN);
				log.info("Nalog iz ADMIN_EMAIL je dobio ulogu ADMIN.");
			}
		});
	}

	/** Da li ovaj email treba da bude admin (koristi se i pri registraciji). */
	public boolean jeAdminEmail(String email) {
		return !adminEmail.isEmpty() && adminEmail.equalsIgnoreCase(email.trim());
	}
}
