package com.pasijans.turist.service;

import java.text.Normalizer;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.pasijans.turist.dto.ApiDto.DokumentDto;
import com.pasijans.turist.dto.ApiDto.KorisnikKratkoDto;
import com.pasijans.turist.dto.ApiDto.ZahtevPonudjacaDto;
import com.pasijans.turist.dto.ApiDto.ZahtevPonudjacaKratkoDto;
import com.pasijans.turist.dto.ZahtevDto.ZahtevPonudjacaZahtev;
import com.pasijans.turist.entity.DokumentZahteva;
import com.pasijans.turist.entity.Grad;
import com.pasijans.turist.entity.Korisnik;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.entity.ZahtevPonudjaca;
import com.pasijans.turist.entity.enums.StatusZahteva;
import com.pasijans.turist.entity.enums.TipDokumenta;
import com.pasijans.turist.entity.enums.Uloga;
import com.pasijans.turist.exception.KonfliktException;
import com.pasijans.turist.exception.NeovlascenException;
import com.pasijans.turist.exception.ResourceNotFoundException;
import com.pasijans.turist.exception.ValidacijaException;
import com.pasijans.turist.repository.GradRepository;
import com.pasijans.turist.repository.KorisnikRepository;
import com.pasijans.turist.repository.PonudjacRepository;
import com.pasijans.turist.repository.ZahtevPonudjacaRepository;
import com.pasijans.turist.service.SkladisteDokumenata.SacuvanFajl;

/**
 * Zahtev korisnika da postane davalac usluga (ponudjac) i odluka admina (docs/API.md, "Zahtev ponudjaca").
 * Posle odluke (odobren ili odbijen) dokumenti se brisu i iz baze i sa diska.
 */
@Service
@Transactional(readOnly = true)
public class ZahtevPonudjacaService {

	/** Uverenje o nekaznjavanju ne sme biti starije od ovoga. */
	static final int UVERENJE_MESECI = 6;

	/** Boje avatara za nove ponudjace (iste kao u demo podacima). */
	private static final List<String> BOJE = List.of("#0c4076", "#7a4cc2", "#0f8a7e", "#c6363c", "#8a1c3c",
			"#b7791f", "#2f6f3e", "#d0612b", "#3b5bdb", "#6b4f2a");

	private final ZahtevPonudjacaRepository zahtevi;
	private final KorisnikRepository korisnici;
	private final PonudjacRepository ponudjaci;
	private final GradRepository gradovi;
	private final SkladisteDokumenata skladiste;

	public ZahtevPonudjacaService(ZahtevPonudjacaRepository zahtevi, KorisnikRepository korisnici,
			PonudjacRepository ponudjaci, GradRepository gradovi, SkladisteDokumenata skladiste) {
		this.zahtevi = zahtevi;
		this.korisnici = korisnici;
		this.ponudjaci = ponudjaci;
		this.gradovi = gradovi;
		this.skladiste = skladiste;
	}

	// ---------- Korisnik ----------

	@Transactional
	public ZahtevPonudjacaDto posalji(Long korisnikId, ZahtevPonudjacaZahtev z, MultipartFile licnaKarta,
			MultipartFile uverenje, MultipartFile izvodApr, String ip) {
		Korisnik k = korisnici.findById(korisnikId)
				.orElseThrow(() -> new NeovlascenException("Nalog više ne postoji. Prijavite se ponovo."));
		if (k.ima(Uloga.PONUDJAC) || ponudjaci.findByKorisnikId(korisnikId).isPresent()) {
			throw new KonfliktException("Već ste davalac usluga.");
		}
		if (zahtevi.existsByKorisnikIdAndStatus(korisnikId, StatusZahteva.NA_CEKANJU)) {
			throw new KonfliktException("Već imate zahtev koji čeka odobrenje.");
		}

		Map<String, String> greske = new LinkedHashMap<>();
		Grad grad = gradovi.findBySlug(z.grad()).orElse(null);
		if (grad == null) {
			greske.put("grad", "Izaberite grad sa spiska.");
		}
		if (z.uverenjeIzdato().isBefore(LocalDate.now().minusMonths(UVERENJE_MESECI))) {
			greske.put("uverenjeIzdato", "Uverenje ne sme biti starije od " + UVERENJE_MESECI + " meseci.");
		}
		if (!UgovorService.VERZIJA.equals(z.ugovorVerzija())) {
			greske.put("ugovorPrihvacen", "Ugovor je u međuvremenu izmenjen. Osvežite stranicu i pročitajte novu verziju.");
		}
		if (z.pravnoLice()) {
			if (prazno(z.nazivFirme())) {
				greske.put("nazivFirme", "Unesite naziv firme.");
			}
			if (prazno(z.pib())) {
				greske.put("pib", "Unesite PIB (9 cifara).");
			}
			if (prazno(z.maticniBroj())) {
				greske.put("maticniBroj", "Unesite matični broj (8 cifara).");
			}
		}
		String vrstaLk = proveriFajl(licnaKarta, "licnaKarta", "Priložite ličnu kartu.", greske);
		String vrstaUv = proveriFajl(uverenje, "uverenje", "Priložite uverenje o nekažnjavanju.", greske);
		String vrstaApr = z.pravnoLice()
				? proveriFajl(izvodApr, "izvodApr", "Priložite izvod iz APR-a.", greske)
				: null;
		if (!greske.isEmpty()) {
			throw new ValidacijaException(greske);
		}

		ZahtevPonudjaca zahtev = new ZahtevPonudjaca();
		zahtev.setKorisnik(k);
		zahtev.setIme(z.ime().trim());
		zahtev.setGrad(grad);
		zahtev.setZanimanje(prazno(z.uloga()) ? null : z.uloga().trim());
		zahtev.setOpis(z.opis().trim());
		zahtev.setJezici(new ArrayList<>(z.jezici().stream().map(String::trim).distinct().toList()));
		zahtev.setPravnoLice(z.pravnoLice());
		if (z.pravnoLice()) {
			zahtev.setNazivFirme(z.nazivFirme().trim());
			zahtev.setPib(z.pib());
			zahtev.setMaticniBroj(z.maticniBroj());
		}
		zahtev.setUverenjeIzdato(z.uverenjeIzdato());
		zahtev.setUgovorVerzija(z.ugovorVerzija());
		zahtev.setUgovorPrihvacen(Instant.now());
		zahtev.setUgovorIp(ip);

		zahtev.dodajDokument(dokument(TipDokumenta.LICNA_KARTA, licnaKarta, vrstaLk));
		zahtev.dodajDokument(dokument(TipDokumenta.UVERENJE_O_NEKAZNJAVANJU, uverenje, vrstaUv));
		if (z.pravnoLice()) {
			zahtev.dodajDokument(dokument(TipDokumenta.IZVOD_APR, izvodApr, vrstaApr));
		}
		zahtevi.save(zahtev);
		return dto(zahtev);
	}

	/** Poslednji zahtev prijavljenog korisnika. */
	public Optional<ZahtevPonudjacaDto> moj(Long korisnikId) {
		return zahtevi.findFirstByKorisnikIdOrderByIdDesc(korisnikId).map(this::dto);
	}

	/** Status poslednjeg zahteva, za KorisnikDto. */
	public String statusPoslednjeg(Long korisnikId) {
		return zahtevi.findFirstByKorisnikIdOrderByIdDesc(korisnikId).map(z -> z.getStatus().name()).orElse(null);
	}

	// ---------- Admin ----------

	public List<ZahtevPonudjacaKratkoDto> lista(StatusZahteva status) {
		return zahtevi.lista(status).stream()
				.map(z -> new ZahtevPonudjacaKratkoDto(z.getId(), z.getStatus().name(), z.getIme(),
						z.getGrad().getSlug(), z.isPravnoLice(), korisnik(z.getKorisnik()), z.getCreatedAt(),
						z.getOdluceno()))
				.toList();
	}

	public ZahtevPonudjacaDto detalj(Long id) {
		return dto(nadji(id));
	}

	public record Preuzimanje(Resource fajl, String vrsta, String naziv) {
	}

	public Preuzimanje dokument(Long zahtevId, Long dokumentId) {
		DokumentZahteva d = nadji(zahtevId).getDokumenti().stream()
				.filter(x -> x.getId().equals(dokumentId))
				.findFirst()
				.orElseThrow(() -> new ResourceNotFoundException("Dokument nije pronađen (možda je već obrisan)."));
		return new Preuzimanje(skladiste.procitaj(d.getFajl()), d.getVrsta(), d.getOriginalnoIme());
	}

	/** Odobrenje: pravi javni profil ponudjaca, dodaje ulogu PONUDJAC i brise dokumente. */
	@Transactional
	public ZahtevPonudjacaDto odobri(Long id, Long adminId) {
		ZahtevPonudjaca z = nadjiNaCekanju(id);
		Korisnik k = z.getKorisnik();
		if (ponudjaci.findByKorisnikId(k.getId()).isPresent()) {
			throw new KonfliktException("Korisnik već ima profil ponuđača.");
		}

		Ponudjac p = new Ponudjac();
		p.setKorisnik(k);
		p.setSlug(jedinstvenSlug(z.getIme()));
		p.setIme(z.getIme());
		p.setGrad(z.getGrad());
		p.setZanimanje(z.getZanimanje());
		p.setOpis(z.getOpis());
		p.setJezici(new ArrayList<>(z.getJezici()));
		p.setVerifikovan(true); // admin je proverio dokumente
		p.setBoja(BOJE.get(ThreadLocalRandom.current().nextInt(BOJE.size())));
		ponudjaci.save(p);

		k.dodajUlogu(Uloga.PONUDJAC);
		zatvori(z, adminId, StatusZahteva.ODOBREN, null);
		return dto(z);
	}

	@Transactional
	public ZahtevPonudjacaDto odbij(Long id, Long adminId, String razlog) {
		ZahtevPonudjaca z = nadjiNaCekanju(id);
		zatvori(z, adminId, StatusZahteva.ODBIJEN, razlog.trim());
		return dto(z);
	}

	// ---------- Pomocno ----------

	private void zatvori(ZahtevPonudjaca z, Long adminId, StatusZahteva status, String razlog) {
		z.setStatus(status);
		z.setRazlogOdbijanja(razlog);
		z.setOdlucio(korisnici.getReferenceById(adminId));
		z.setOdluceno(Instant.now());
		List<String> fajlovi = z.getDokumenti().stream().map(DokumentZahteva::getFajl).toList();
		z.getDokumenti().clear();
		skladiste.obrisiPosleUspeha(fajlovi);
	}

	private ZahtevPonudjaca nadji(Long id) {
		return zahtevi.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Zahtev " + id + " nije pronađen."));
	}

	private ZahtevPonudjaca nadjiNaCekanju(Long id) {
		ZahtevPonudjaca z = nadji(id);
		if (z.getStatus() != StatusZahteva.NA_CEKANJU) {
			throw new KonfliktException("Zahtev je već rešen.");
		}
		return z;
	}

	private String proveriFajl(MultipartFile f, String polje, String porukaAkoNema, Map<String, String> greske) {
		if (f == null || f.isEmpty()) {
			greske.put(polje, porukaAkoNema);
			return null;
		}
		String vrsta = skladiste.vrsta(f);
		if (vrsta == null) {
			greske.put(polje, "Dozvoljeni su samo PDF, JPG i PNG fajlovi.");
		}
		return vrsta;
	}

	private DokumentZahteva dokument(TipDokumenta tip, MultipartFile f, String vrsta) {
		SacuvanFajl s = skladiste.sacuvaj(f, vrsta);
		DokumentZahteva d = new DokumentZahteva();
		d.setTip(tip);
		String ime = f.getOriginalFilename() == null || f.getOriginalFilename().isBlank()
				? tip.name().toLowerCase(Locale.ROOT)
				: f.getOriginalFilename();
		d.setOriginalnoIme(ime.length() > 200 ? ime.substring(ime.length() - 200) : ime);
		d.setVrsta(s.vrsta());
		d.setVelicina(s.velicina());
		d.setFajl(s.fajl());
		return d;
	}

	/** "Jelena Đurić" -> "jelena-djuric"; ako je zauzet, "jelena-djuric-2" itd. */
	private String jedinstvenSlug(String ime) {
		String s = ime.toLowerCase(Locale.ROOT).replace("đ", "dj");
		s = Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
		s = s.replaceAll("[^a-z0-9]+", "-").replaceAll("(^-+|-+$)", "");
		if (s.length() > 70) {
			s = s.substring(0, 70).replaceAll("-+$", "");
		}
		if (s.isEmpty()) {
			s = "ponudjac";
		}
		String kandidat = s;
		for (int i = 2; ponudjaci.existsBySlug(kandidat); i++) {
			kandidat = s + "-" + i;
		}
		return kandidat;
	}

	private ZahtevPonudjacaDto dto(ZahtevPonudjaca z) {
		List<DokumentDto> dokumenti = z.getDokumenti().stream()
				.map(d -> new DokumentDto(d.getId(), d.getTip().name(), d.getOriginalnoIme(), d.getVrsta(),
						d.getVelicina()))
				.toList();
		return new ZahtevPonudjacaDto(z.getId(), z.getStatus().name(), z.getIme(), z.getGrad().getSlug(),
				z.getZanimanje(), z.getOpis(), List.copyOf(z.getJezici()), z.isPravnoLice(), z.getNazivFirme(),
				z.getPib(), z.getMaticniBroj(), z.getUverenjeIzdato(), z.getUgovorVerzija(), z.getUgovorPrihvacen(),
				z.getCreatedAt(), z.getOdluceno(), z.getRazlogOdbijanja(), korisnik(z.getKorisnik()), dokumenti);
	}

	private static KorisnikKratkoDto korisnik(Korisnik k) {
		return new KorisnikKratkoDto(k.getId(), k.punoIme(), k.getEmail());
	}

	private static boolean prazno(String s) {
		return s == null || s.isBlank();
	}
}
