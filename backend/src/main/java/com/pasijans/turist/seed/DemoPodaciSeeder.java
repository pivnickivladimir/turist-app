package com.pasijans.turist.seed;

import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.pasijans.turist.entity.CenovniStepen;
import com.pasijans.turist.entity.Grad;
import com.pasijans.turist.entity.Kategorija;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.entity.Recenzija;
import com.pasijans.turist.entity.Slika;
import com.pasijans.turist.entity.Trajanje;
import com.pasijans.turist.entity.Usluga;
import com.pasijans.turist.entity.enums.StatusUsluge;
import com.pasijans.turist.repository.GradRepository;
import com.pasijans.turist.repository.KategorijaRepository;
import com.pasijans.turist.repository.PonudjacRepository;
import com.pasijans.turist.repository.UslugaRepository;
import com.pasijans.turist.seed.DemoPodaci.SlikaZapis;

import tools.jackson.databind.json.JsonMapper;

/**
 * Upisuje izmisljene demo podatke (seed/demo-podaci.json) u PRAZNU bazu pri pokretanju.
 * Sluzi samo dok nema pravih ponudjaca; iskljucuje se sa app.demo-podaci.ucitaj=false.
 * Ako u bazi vec postoji ijedna usluga, ne radi nista.
 */
@Component
@Order(3)
@ConditionalOnBooleanProperty("app.demo-podaci.ucitaj")
public class DemoPodaciSeeder implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(DemoPodaciSeeder.class);
	static final String FAJL = "seed/demo-podaci.json";

	private final JsonMapper jsonMapper;
	private final KategorijaRepository kategorije;
	private final GradRepository gradovi;
	private final PonudjacRepository ponudjaci;
	private final UslugaRepository usluge;

	public DemoPodaciSeeder(JsonMapper jsonMapper, KategorijaRepository kategorije, GradRepository gradovi,
			PonudjacRepository ponudjaci, UslugaRepository usluge) {
		this.jsonMapper = jsonMapper;
		this.kategorije = kategorije;
		this.gradovi = gradovi;
		this.ponudjaci = ponudjaci;
		this.usluge = usluge;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) throws IOException {
		if (usluge.count() > 0) {
			log.info("Demo podaci se ne ucitavaju: baza vec ima usluge.");
			return;
		}

		DemoPodaci podaci;
		try (InputStream in = new ClassPathResource(FAJL).getInputStream()) {
			podaci = jsonMapper.readValue(in, DemoPodaci.class);
		}

		Map<String, Kategorija> kategorijaPoSlugu = sacuvajKategorije(podaci);
		Map<String, Grad> gradPoSlugu = sacuvajGradove(podaci);
		Map<String, Ponudjac> ponudjacPoSlugu = sacuvajPonudjace(podaci, gradPoSlugu);
		sacuvajUsluge(podaci, kategorijaPoSlugu, gradPoSlugu, ponudjacPoSlugu);

		log.info("Ucitani demo podaci: {} kategorija, {} gradova, {} ponudjaca, {} usluga.",
				kategorijaPoSlugu.size(), gradPoSlugu.size(), ponudjacPoSlugu.size(), podaci.usluge().size());
	}

	private Map<String, Kategorija> sacuvajKategorije(DemoPodaci podaci) {
		// Kategorije i gradovi mogu vec postojati (npr. dodati rucno); postojeci se ne diraju.
		for (var z : podaci.kategorije()) {
			if (!kategorije.existsBySlug(z.slug())) {
				var k = new Kategorija();
				k.setSlug(z.slug());
				k.setNaziv(z.naziv());
				k.setJednina(z.jednina());
				k.setIkona(z.ikona());
				kategorije.save(k);
			}
		}
		return poSlugu(kategorije.findAll(), Kategorija::getSlug);
	}

	private Map<String, Grad> sacuvajGradove(DemoPodaci podaci) {
		for (var z : podaci.gradovi()) {
			if (!gradovi.existsBySlug(z.slug())) {
				var g = new Grad();
				g.setSlug(z.slug());
				g.setNaziv(z.naziv());
				g.setWikiNaslov(z.wikiNaslov());
				g.setLat(z.lat());
				g.setLng(z.lng());
				gradovi.save(g);
			}
		}
		return poSlugu(gradovi.findAll(), Grad::getSlug);
	}

	private Map<String, Ponudjac> sacuvajPonudjace(DemoPodaci podaci, Map<String, Grad> gradPoSlugu) {
		for (var z : podaci.ponudjaci()) {
			if (ponudjaci.existsBySlug(z.slug())) {
				continue;
			}
			var p = new Ponudjac();
			p.setSlug(z.slug());
			p.setIme(z.ime());
			p.setGrad(obavezno(gradPoSlugu, z.grad(), "grad"));
			p.setZanimanje(z.zanimanje());
			p.setOpis(z.opis());
			p.setJezici(z.jezici());
			p.setVerifikovan(z.verifikovan());
			p.setBoja(z.boja());
			if (z.clanOd() != null) {
				p.setCreatedAt(LocalDate.of(z.clanOd(), 1, 1).atStartOfDay().toInstant(ZoneOffset.UTC));
			}
			ponudjaci.save(p);
		}
		return poSlugu(ponudjaci.findAll(), Ponudjac::getSlug);
	}

	private void sacuvajUsluge(DemoPodaci podaci, Map<String, Kategorija> kategorijaPoSlugu,
			Map<String, Grad> gradPoSlugu, Map<String, Ponudjac> ponudjacPoSlugu) {
		for (var z : podaci.usluge()) {
			var u = new Usluga();
			u.setStatus(StatusUsluge.ODOBRENA); // demo usluge su vec javne
			u.setSlug(z.slug());
			u.setNaziv(z.naziv());
			u.setKategorija(obavezno(kategorijaPoSlugu, z.kategorija(), "kategorija"));
			u.setGrad(obavezno(gradPoSlugu, z.grad(), "grad"));
			u.setPonudjac(obavezno(ponudjacPoSlugu, z.ponudjac(), "ponudjac"));
			u.setKratakOpis(z.kratakOpis());
			u.setOpis(z.opis());
			u.setTrajanje(new Trajanje(z.trajanje().vrednost(), z.trajanje().jedinica(), z.trajanje().minimum()));
			u.setUkljuceno(z.ukljuceno());

			for (var c : z.cene()) {
				var stepen = new CenovniStepen();
				stepen.setOznaka(c.oznaka());
				stepen.setMinLjudi(c.minLjudi());
				stepen.setMaxLjudi(c.maxLjudi());
				stepen.setIznosRsd(c.iznosRsd());
				stepen.setPo(c.po());
				u.dodajCenu(stepen);
			}

			int i = 0;
			for (var s : z.slike()) {
				u.dodajSliku(slika(s, i++));
			}

			for (var r : z.recenzije()) {
				var rec = new Recenzija();
				rec.setAutor(r.autor());
				rec.setZemlja(r.zemlja());
				rec.setDatum(r.datum());
				rec.setOcena(r.ocena());
				rec.setTekst(r.tekst());
				int j = 0;
				for (var s : r.slike()) {
					rec.dodajSliku(slika(s, j++));
				}
				u.dodajRecenziju(rec);
			}

			usluge.save(u);
		}
	}

	private static Slika slika(SlikaZapis z, int redosled) {
		var s = new Slika();
		s.setUrl(z.url());
		s.setAutor(z.autor());
		s.setLicenca(z.licenca());
		s.setIzvor(z.izvor());
		s.setRedosled(redosled);
		return s;
	}

	private static <T> Map<String, T> poSlugu(List<T> lista, Function<T, String> slug) {
		return lista.stream().collect(Collectors.toMap(slug, Function.identity()));
	}

	private static <T> T obavezno(Map<String, T> mapa, String slug, String sta) {
		T t = mapa.get(slug);
		if (t == null) {
			throw new IllegalStateException("Demo podaci: nepoznat " + sta + " '" + slug + "'");
		}
		return t;
	}
}
