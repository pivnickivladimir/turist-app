package com.pasijans.turist.seed;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.pasijans.turist.entity.Kategorija;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.entity.Usluga;
import com.pasijans.turist.repository.KategorijaRepository;
import com.pasijans.turist.repository.PonudjacRepository;
import com.pasijans.turist.repository.UslugaRepository;

import tools.jackson.databind.json.JsonMapper;

/**
 * Jednokratna migracija postojece baze na nove kategorije (dogovor tima, decembar 2026):
 * {@code vodic}, {@code smestaj}, {@code iskustvo} -> {@code priroda}, {@code znamenitosti}, {@code sport-rekreacija}.
 * <ul>
 * <li>Smestaj se ukida: usluge iz te kategorije se brisu (sa cenama, slikama i recenzijama), a demo ponudjaci
 * (bez naloga) koji posle toga nemaju nijednu uslugu se brisu.</li>
 * <li>Ostale usluge dobijaju kategoriju iz demo-podaci.json (po slug-u usluge), a ako ih tamo nema, "znamenitosti".</li>
 * <li>Stare kategorije se brisu.</li>
 * </ul>
 * Ako u bazi nema starih kategorija (nova baza ili vec migrirana), ne radi nista. Radi pre {@link DemoPodaciSeeder}.
 */
@Component
@Order(1)
public class MigracijaKategorija implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(MigracijaKategorija.class);

	static final Set<String> STARE = Set.of("vodic", "smestaj", "iskustvo");
	private static final String UKINUTA = "smestaj";
	private static final String PODRAZUMEVANA = "znamenitosti";

	private final JsonMapper jsonMapper;
	private final KategorijaRepository kategorije;
	private final UslugaRepository usluge;
	private final PonudjacRepository ponudjaci;

	public MigracijaKategorija(JsonMapper jsonMapper, KategorijaRepository kategorije, UslugaRepository usluge,
			PonudjacRepository ponudjaci) {
		this.jsonMapper = jsonMapper;
		this.kategorije = kategorije;
		this.usluge = usluge;
		this.ponudjaci = ponudjaci;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) throws IOException {
		List<Kategorija> stare = kategorije.findAll().stream().filter(k -> STARE.contains(k.getSlug())).toList();
		if (stare.isEmpty()) {
			return;
		}

		DemoPodaci podaci;
		try (InputStream in = new ClassPathResource(DemoPodaciSeeder.FAJL).getInputStream()) {
			podaci = jsonMapper.readValue(in, DemoPodaci.class);
		}

		Map<String, Kategorija> nove = new HashMap<>();
		for (var z : podaci.kategorije()) {
			Kategorija k = kategorije.findBySlug(z.slug()).orElseGet(Kategorija::new);
			k.setSlug(z.slug());
			k.setNaziv(z.naziv());
			k.setJednina(z.jednina());
			k.setIkona(z.ikona());
			nove.put(z.slug(), kategorije.save(k));
		}
		Map<String, String> kategorijaUsluge = new HashMap<>();
		podaci.usluge().forEach(u -> kategorijaUsluge.put(u.slug(), u.kategorija()));

		int premestene = 0;
		int obrisane = 0;
		Set<Ponudjac> pogodjeni = new HashSet<>();
		for (Usluga u : usluge.findAll()) {
			String stara = u.getKategorija().getSlug();
			if (!STARE.contains(stara)) {
				continue;
			}
			if (UKINUTA.equals(stara)) {
				pogodjeni.add(u.getPonudjac());
				usluge.delete(u);
				obrisane++;
			} else {
				u.setKategorija(nove.get(kategorijaUsluge.getOrDefault(u.getSlug(), PODRAZUMEVANA)));
				premestene++;
			}
		}
		usluge.flush();

		int obrisaniPonudjaci = 0;
		for (Ponudjac p : pogodjeni) {
			if (p.getKorisnik() == null && usluge.findByPonudjacIdOrderById(p.getId()).isEmpty()) {
				ponudjaci.delete(p);
				obrisaniPonudjaci++;
			}
		}
		kategorije.deleteAll(stare);

		log.info("Migracija kategorija: {} usluga premesteno, {} usluga smestaja obrisano, {} demo ponudjaca obrisano.",
				premestene, obrisane, obrisaniPonudjaci);
	}
}
