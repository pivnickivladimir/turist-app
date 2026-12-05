package com.pasijans.turist.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.pasijans.turist.dto.ApiDto.CenaDto;
import com.pasijans.turist.dto.ApiDto.SlikaDto;
import com.pasijans.turist.dto.ApiDto.UslugaPonudjacaDto;
import com.pasijans.turist.dto.ApiDto.UslugaPonudjacaKratkoDto;
import com.pasijans.turist.dto.ZahtevDto.CenaZahtev;
import com.pasijans.turist.dto.ZahtevDto.UslugaZahtev;
import com.pasijans.turist.entity.CenovniStepen;
import com.pasijans.turist.entity.Grad;
import com.pasijans.turist.entity.Kategorija;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.entity.Trajanje;
import com.pasijans.turist.entity.Usluga;
import com.pasijans.turist.entity.enums.JedinicaCene;
import com.pasijans.turist.entity.enums.JedinicaTrajanja;
import com.pasijans.turist.entity.enums.StatusUsluge;
import com.pasijans.turist.exception.KonfliktException;
import com.pasijans.turist.exception.ResourceNotFoundException;
import com.pasijans.turist.exception.ValidacijaException;
import com.pasijans.turist.exception.ZabranjenoException;
import com.pasijans.turist.mapper.ApiMapper;
import com.pasijans.turist.repository.CenovniStepenRepository;
import com.pasijans.turist.repository.GradRepository;
import com.pasijans.turist.repository.KategorijaRepository;
import com.pasijans.turist.repository.PonudjacRepository;
import com.pasijans.turist.repository.SlikaRepository;
import com.pasijans.turist.repository.UslugaRepository;
import com.pasijans.turist.util.Slug;

/**
 * Usluge ponudjaca (docs/API.md, "/api/ja/usluge") i odobravanje usluga (admin, "/api/admin/usluge").
 * <p>
 * Nova usluga dobija status NA_CEKANJU i nije javna dok je admin ne odobri. Izmena objavljene usluge ne trazi
 * odobrenje (dogovor tima): usluga ostaje javna sa novim podacima. Izmena odbijene ponovo je salje na odobrenje.
 * Ponudjac menja i brise
 * samo svoje usluge (tudja: 403). Fotografije se za sada ne otpremaju; nova usluga nema slika.
 */
@Service
@Transactional(readOnly = true)
public class UredjivanjeUslugaService {

	private final UslugaRepository usluge;
	private final PonudjacRepository ponudjaci;
	private final KategorijaRepository kategorije;
	private final GradRepository gradovi;
	private final CenovniStepenRepository cene;
	private final SlikaRepository slike;

	public UredjivanjeUslugaService(UslugaRepository usluge, PonudjacRepository ponudjaci,
			KategorijaRepository kategorije, GradRepository gradovi, CenovniStepenRepository cene,
			SlikaRepository slike) {
		this.usluge = usluge;
		this.ponudjaci = ponudjaci;
		this.kategorije = kategorije;
		this.gradovi = gradovi;
		this.cene = cene;
		this.slike = slike;
	}

	// ---------- Ponudjac ----------

	public List<UslugaPonudjacaKratkoDto> moje(Long korisnikId) {
		Ponudjac p = ponudjacKorisnika(korisnikId);
		List<Usluga> lista = new ArrayList<>(usluge.findByPonudjacIdOrderById(p.getId()));
		lista.sort(Comparator.comparing(Usluga::getId).reversed()); // najnovije prve
		return kratko(lista);
	}

	public UslugaPonudjacaDto moja(Long korisnikId, String slug) {
		return dto(svoja(korisnikId, slug));
	}

	@Transactional
	public UslugaPonudjacaDto nova(Long korisnikId, UslugaZahtev z) {
		Ponudjac p = ponudjacKorisnika(korisnikId);
		Usluga u = new Usluga();
		u.setPonudjac(p);
		u.setSlug(Slug.jedinstven(z.naziv(), "usluga", usluge::existsBySlug));
		popuni(u, z);
		posaljiNaOdobrenje(u);
		usluge.save(u);
		return dto(u);
	}

	/**
	 * Izmena. Objavljena usluga ostaje objavljena (izmene su odmah javne); odbijena ide ponovo na odobrenje,
	 * a ona koja ceka i dalje ceka. Slug se ne menja.
	 */
	@Transactional
	public UslugaPonudjacaDto izmeni(Long korisnikId, String slug, UslugaZahtev z) {
		Usluga u = svoja(korisnikId, slug);
		popuni(u, z);
		if (u.getStatus() != StatusUsluge.ODOBRENA) {
			posaljiNaOdobrenje(u);
		}
		usluge.flush(); // da greske iz baze stignu pre odgovora
		return dto(u);
	}

	@Transactional
	public void obrisi(Long korisnikId, String slug) {
		usluge.delete(svoja(korisnikId, slug));
	}

	// ---------- Admin ----------

	/** @param status "NA_CEKANJU" | "ODOBRENA" | "ODBIJENA", ili prazno za sve */
	public List<UslugaPonudjacaKratkoDto> zaAdmina(String status) {
		StatusUsluge s = null;
		if (StringUtils.hasText(status)) {
			try {
				s = StatusUsluge.valueOf(status.trim());
			} catch (IllegalArgumentException e) {
				throw new IllegalArgumentException("Nepoznat status: " + status);
			}
		}
		return kratko(usluge.zaAdmina(s));
	}

	public UslugaPonudjacaDto zaAdminaDetalj(String slug) {
		return dto(pronadji(slug));
	}

	@Transactional
	public UslugaPonudjacaDto odobri(String slug) {
		Usluga u = naCekanju(slug);
		u.setStatus(StatusUsluge.ODOBRENA);
		u.setRazlogOdbijanja(null);
		u.setOdluceno(Instant.now());
		return dto(u);
	}

	@Transactional
	public UslugaPonudjacaDto odbij(String slug, String razlog) {
		Usluga u = naCekanju(slug);
		u.setStatus(StatusUsluge.ODBIJENA);
		u.setRazlogOdbijanja(razlog.trim());
		u.setOdluceno(Instant.now());
		return dto(u);
	}

	// ---------- Pomocne ----------

	private Ponudjac ponudjacKorisnika(Long korisnikId) {
		return ponudjaci.findByKorisnikId(korisnikId)
				.orElseThrow(() -> new ZabranjenoException("Samo davalac usluga može da upravlja uslugama."));
	}

	private Usluga pronadji(String slug) {
		return usluge.findBySlug(slug)
				.orElseThrow(() -> new ResourceNotFoundException("Usluga '" + slug + "' nije pronadjena"));
	}

	private Usluga svoja(Long korisnikId, String slug) {
		Usluga u = pronadji(slug);
		Ponudjac vlasnik = u.getPonudjac();
		if (vlasnik.getKorisnik() == null || !vlasnik.getKorisnik().getId().equals(korisnikId)) {
			throw new ZabranjenoException("Ovo nije vaša usluga.");
		}
		return u;
	}

	private Usluga naCekanju(String slug) {
		Usluga u = pronadji(slug);
		if (u.getStatus() != StatusUsluge.NA_CEKANJU) {
			throw new KonfliktException("Usluga je već rešena.");
		}
		return u;
	}

	/** Prepisuje polja iz forme. Sve provere su pre bilo kakve izmene. Status ne menja. */
	private void popuni(Usluga u, UslugaZahtev z) {
		Map<String, String> greske = new LinkedHashMap<>();
		Kategorija kategorija = kategorije.findBySlug(z.kategorija().trim()).orElse(null);
		if (kategorija == null) {
			greske.put("kategorija", "Izaberite kategoriju sa spiska.");
		}
		Grad grad = gradovi.findBySlug(z.grad().trim()).orElse(null);
		if (grad == null) {
			greske.put("grad", "Izaberite grad sa spiska.");
		}
		proveriStepene(z.cene(), greske);
		if (!greske.isEmpty()) {
			throw new ValidacijaException(greske);
		}

		u.setNaziv(z.naziv().trim());
		u.setKategorija(kategorija);
		u.setGrad(grad);
		u.setKratakOpis(z.kratakOpis().trim());
		u.setOpis(new ArrayList<>(z.opis().stream().map(String::trim).toList()));
		u.setUkljuceno(new ArrayList<>(z.ukljuceno() == null ? List.of()
				: z.ukljuceno().stream().map(String::trim).toList()));
		u.setTrajanje(new Trajanje(z.trajanje().vrednost().setScale(1, RoundingMode.HALF_UP),
				jedinicaTrajanja(z.trajanje().jedinica()), Boolean.TRUE.equals(z.trajanje().minimum())));

		u.getCene().clear();
		z.cene().stream().sorted(Comparator.comparing(CenaZahtev::min)).forEach(c -> {
			CenovniStepen s = new CenovniStepen();
			s.setOznaka(c.oznaka().trim());
			s.setMinLjudi(c.min());
			s.setMaxLjudi(c.max());
			s.setIznosRsd(BigDecimal.valueOf(c.iznos()));
			s.setPo(jedinicaCene(c.po()));
			u.dodajCenu(s);
		});

		u.setUpdatedAt(Instant.now()); // i kad se menjaju samo cene (druga tabela), izmena se vidi
	}

	private static void posaljiNaOdobrenje(Usluga u) {
		u.setStatus(StatusUsluge.NA_CEKANJU);
		u.setRazlogOdbijanja(null);
		u.setOdluceno(null);
	}

	/**
	 * Stepeni moraju da pokriju opseg od 1 osobe bez rupa i preklapanja: prvi pocinje od 1, svaki sledeci od
	 * max prethodnog + 1. Greske idu na polje konkretnog stepena ({@code cene[i].min}) ili na {@code cene}.
	 */
	static void proveriStepene(List<CenaZahtev> stepeni, Map<String, String> greske) {
		boolean ispravni = true;
		for (int i = 0; i < stepeni.size(); i++) {
			CenaZahtev c = stepeni.get(i);
			if (c.min() > c.max()) {
				greske.put("cene[" + i + "].max", "„Do“ mora biti veće ili jednako „od“.");
				ispravni = false;
			}
		}
		if (!ispravni) {
			return;
		}
		List<CenaZahtev> poredjani = stepeni.stream().sorted(Comparator.comparing(CenaZahtev::min)).toList();
		if (poredjani.get(0).min() != 1) {
			greske.put("cene", "Prvi stepen mora da počne od 1 osobe.");
			return;
		}
		for (int i = 1; i < poredjani.size(); i++) {
			int prethodniMax = poredjani.get(i - 1).max();
			int min = poredjani.get(i).min();
			if (min <= prethodniMax) {
				greske.put("cene", "Stepeni se preklapaju: " + poredjani.get(i - 1).oznaka() + " i "
						+ poredjani.get(i).oznaka() + ".");
				return;
			}
			if (min > prethodniMax + 1) {
				greske.put("cene", "Nedostaje stepen za " + (prethodniMax + 1)
						+ (min - 1 > prethodniMax + 1 ? "–" + (min - 1) : "") + " osoba.");
				return;
			}
		}
	}

	private static JedinicaTrajanja jedinicaTrajanja(String j) {
		return switch (j) {
			case "h" -> JedinicaTrajanja.SAT;
			case "dan" -> JedinicaTrajanja.DAN;
			default -> JedinicaTrajanja.NOC;
		};
	}

	private static JedinicaCene jedinicaCene(String po) {
		return switch (po) {
			case "osoba" -> JedinicaCene.OSOBA;
			case "grupa" -> JedinicaCene.GRUPA;
			default -> JedinicaCene.NOC;
		};
	}

	/** Liste bez N+1: cene i naslovne slike sa po jednim upitom za sve usluge. */
	private List<UslugaPonudjacaKratkoDto> kratko(List<Usluga> lista) {
		if (lista.isEmpty()) {
			return List.of();
		}
		List<Long> ids = lista.stream().map(Usluga::getId).toList();
		Map<Long, List<CenaDto>> cenePoUslugi = cene.findByUslugaIdInOrderByUslugaIdAscMinLjudiAsc(ids).stream()
				.collect(Collectors.groupingBy(c -> c.getUsluga().getId(),
						Collectors.mapping(ApiMapper::cena, Collectors.toList())));
		Map<Long, SlikaDto> naslovna = slike.naslovneSlike(ids).stream()
				.collect(Collectors.toMap(s -> s.getUsluga().getId(), ApiMapper::slika, (prva, druga) -> prva));
		return lista.stream().map(u -> new UslugaPonudjacaKratkoDto(u.getId(), u.getSlug(), u.getNaziv(),
				u.getKategorija().getSlug(), u.getGrad().getSlug(), ApiMapper.ponudjacKratko(u.getPonudjac()),
				u.getKratakOpis(), cenePoUslugi.getOrDefault(u.getId(), List.of()),
				naslovna.containsKey(u.getId()) ? List.of(naslovna.get(u.getId())) : List.of(),
				status(u), u.getRazlogOdbijanja(), u.getUpdatedAt()))
				.toList();
	}

	private UslugaPonudjacaDto dto(Usluga u) {
		List<SlikaDto> galerija = u.getId() == null ? List.of()
				: slike.findByUslugaIdOrderByRedosledAsc(u.getId()).stream().map(ApiMapper::slika).toList();
		return new UslugaPonudjacaDto(u.getId(), u.getSlug(), u.getNaziv(), u.getKategorija().getSlug(),
				u.getGrad().getSlug(), ApiMapper.ponudjacKratko(u.getPonudjac()), u.getKratakOpis(),
				List.copyOf(u.getOpis()), ApiMapper.trajanje(u.getTrajanje()), List.copyOf(u.getUkljuceno()),
				u.getCene().stream().map(ApiMapper::cena).toList(), galerija, status(u), u.getRazlogOdbijanja(),
				u.getUpdatedAt(), u.getOdluceno());
	}

	private static String status(Usluga u) {
		return u.getStatus() == null ? StatusUsluge.ODOBRENA.name() : u.getStatus().name();
	}
}
