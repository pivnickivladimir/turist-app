package com.pasijans.turist.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.pasijans.turist.repository.UslugaRepository;

/**
 * Pri pokretanju: usluge iz vremena pre polja {@code usluga.status} (kolona je null) postaju ODOBRENA,
 * jer su do tada bile javne. Posle prvog pokretanja ne menja nista.
 */
@Component
@Order(2)
public class PripremaUsluga implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(PripremaUsluga.class);

	private final UslugaRepository usluge;

	public PripremaUsluga(UslugaRepository usluge) {
		this.usluge = usluge;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		int broj = usluge.odobriBezStatusa();
		if (broj > 0) {
			log.info("Priprema usluga: {} postojecih usluga je oznaceno kao odobreno.", broj);
		}
	}
}
