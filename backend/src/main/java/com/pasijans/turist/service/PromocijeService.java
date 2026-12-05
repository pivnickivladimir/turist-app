package com.pasijans.turist.service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.pasijans.turist.dto.ApiDto.OpcijaPromocijeDto;
import com.pasijans.turist.dto.ApiDto.PonudaPromocijeDto;
import com.pasijans.turist.dto.ApiDto.PromocijaDto;
import com.pasijans.turist.dto.ApiDto.PromovisaneDto;
import com.pasijans.turist.dto.ApiDto.RezervisanaUslugaDto;
import com.pasijans.turist.dto.ApiDto.SlikaDto;
import com.pasijans.turist.dto.ApiDto.UslugaKratkoDto;
import com.pasijans.turist.dto.ZahtevDto.PromocijaZahtev;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.entity.Promocija;
import com.pasijans.turist.entity.Usluga;
import com.pasijans.turist.entity.enums.StatusPromocije;
import com.pasijans.turist.entity.enums.StatusUsluge;
import com.pasijans.turist.entity.enums.TipPromocije;
import com.pasijans.turist.exception.KonfliktException;
import com.pasijans.turist.exception.ResourceNotFoundException;
import com.pasijans.turist.exception.ValidacijaException;
import com.pasijans.turist.exception.ZabranjenoException;
import com.pasijans.turist.mapper.ApiMapper;
import com.pasijans.turist.repository.PonudjacRepository;
import com.pasijans.turist.repository.PromocijaRepository;
import com.pasijans.turist.repository.SlikaRepository;
import com.pasijans.turist.repository.UslugaRepository;

/**
 * Placena promocija (docs/API.md, "Promocija"). Faza 1: ponudjac salje zahtev i uplacuje rucno,
 * admin posle uplate ukljucuje promociju. Cenik i broj mesta su dogovor tima (decembar 2026).
 */
@Service
@Transactional(readOnly = true)
public class PromocijeService {

	/** Trajanja koja se prodaju, u danima. */
	static final List<Integer> TRAJANJA = List.of(7, 30);

	/** Gradovi sa skupljom promocijom u gradu na 30 dana. */
	static final Set<String> VELIKI_GRADOVI = Set.of("beograd", "novi-sad", "nis");

	/** Najvise aktivnih promocija: LISTA po kategoriji u gradu, GRAD po gradu. */
	static int mesta(TipPromocije tip) {
		return tip == TipPromocije.LISTA ? 5 : 3;
	}

	/** Cena u dinarima. */
	static long cena(TipPromocije tip, int dana, String grad) {
		if (tip == TipPromocije.LISTA) {
			return dana == 7 ? 990 : 2990;
		}
		if (dana == 7) {
			return 2490;
		}
		return VELIKI_GRADOVI.contains(grad) ? 9990 : 7990;
	}

	private final PromocijaRepository promocije;
	private final UslugaRepository usluge;
	private final PonudjacRepository ponudjaci;
	private final SlikaRepository slike;
	private final UslugaService uslugaService;

	public PromocijeService(PromocijaRepository promocije, UslugaRepository usluge, PonudjacRepository ponudjaci,
			SlikaRepository slike, UslugaService uslugaService) {
		this.promocije = promocije;
		this.usluge = usluge;
		this.ponudjaci = ponudjaci;
		this.slike = slike;
		this.uslugaService = uslugaService;
	}

	// ---------- Javno ----------

	/** Usluge koje se sada promovisu u gradu, nasumicnim redom (rotacija). */
	public PromovisaneDto javno(String grad) {
		if (!StringUtils.hasText(grad)) {
			return new PromovisaneDto(List.of(), List.of());
		}
		List<Promocija> aktivne = promocije.aktivneUGradu(grad.trim(), Instant.now());
		return new PromovisaneDto(kartice(aktivne, TipPromocije.GRAD), kartice(aktivne, TipPromocije.LISTA));
	}

	private List<UslugaKratkoDto> kartice(List<Promocija> aktivne, TipPromocije tip) {
		List<Usluga> lista = new ArrayList<>(aktivne.stream().filter(p -> p.getTip() == tip)
				.map(Promocija::getUsluga).distinct().toList());
		Collections.shuffle(lista);
		return uslugaService.kartice(lista);
	}

	// ---------- Ponudjac ----------

	public List<PromocijaDto> moje(Long korisnikId) {
		return uDto(promocije.zaPonudjaca(ponudjacKorisnika(korisnikId).getId()));
	}

	/** Cenik za uslugu, slobodna mesta i promocije te usluge. */
	public PonudaPromocijeDto ponuda(Long korisnikId, String slug) {
		Usluga u = svoja(korisnikId, slug);
		Instant sada = Instant.now();
		List<OpcijaPromocijeDto> opcije = new ArrayList<>();
		for (TipPromocije tip : TipPromocije.values()) {
			long slobodno = Math.max(0, mesta(tip) - zauzeto(tip, u, sada));
			for (int dana : TRAJANJA) {
				opcije.add(new OpcijaPromocijeDto(naziv(tip), dana, cena(tip, dana, u.getGrad().getSlug()), mesta(tip),
						slobodno));
			}
		}
		List<PromocijaDto> njene = uDto(promocije.zaPonudjaca(u.getPonudjac().getId()).stream()
				.filter(p -> p.getUsluga().getId().equals(u.getId())).toList());
		return new PonudaPromocijeDto(usluga(u, naslovne(List.of(u.getId())).get(u.getId())), opcije, njene);
	}

	@Transactional
	public PromocijaDto zatrazi(Long korisnikId, PromocijaZahtev z) {
		Usluga u = svoja(korisnikId, z.usluga().trim());
		if (!TRAJANJA.contains(z.dana())) {
			throw new ValidacijaException(Map.of("dana", "Trajanje je 7 ili 30 dana."));
		}
		if (!u.isAktivna() || u.getStatus() != StatusUsluge.ODOBRENA) {
			throw new KonfliktException("Promovisati se može samo objavljena usluga.");
		}
		TipPromocije tip = TipPromocije.valueOf(z.tip().toUpperCase());
		if (promocije.imaOtvorenu(u.getId(), tip, Instant.now())) {
			throw new KonfliktException("tip", "Ova usluga već ima zahtev ili aktivnu promociju te vrste.");
		}
		Promocija p = new Promocija();
		p.setUsluga(u);
		p.setTip(tip);
		p.setDana(z.dana());
		p.setCenaRsd(BigDecimal.valueOf(cena(tip, z.dana(), u.getGrad().getSlug())));
		p.setStatus(StatusPromocije.NA_CEKANJU);
		return uDto(promocije.save(p));
	}

	/** Ponudjac otkazuje zahtev pre ukljucenja. */
	@Transactional
	public PromocijaDto otkazi(Long korisnikId, Long id) {
		Ponudjac pon = ponudjacKorisnika(korisnikId);
		Promocija p = promocije.saUslugom(id)
				.filter(x -> x.getUsluga().getPonudjac().getId().equals(pon.getId()))
				.orElseThrow(() -> nema(id));
		naCekanju(p);
		p.setStatus(StatusPromocije.OTKAZANA);
		return uDto(p);
	}

	// ---------- Admin ----------

	/** status: "NA_CEKANJU" | "AKTIVNA" | ... (kao u PromocijaDto) ili prazno za sve; na cekanju najstariji prvi. */
	public List<PromocijaDto> zaAdmina(String status) {
		List<PromocijaDto> sve = uDto(promocije.sve());
		if (!StringUtils.hasText(status)) {
			List<PromocijaDto> obrnuto = new ArrayList<>(sve);
			Collections.reverse(obrnuto);
			return obrnuto;
		}
		return sve.stream().filter(p -> p.status().equals(status)).toList();
	}

	/** Posle uplate: promocija vazi od sada narednih {@code dana} dana, ako ima slobodnog mesta. */
	@Transactional
	public PromocijaDto ukljuci(Long id) {
		Promocija p = naCekanju(pronadji(id));
		Usluga u = p.getUsluga();
		if (!u.isAktivna() || u.getStatus() != StatusUsluge.ODOBRENA) {
			throw new KonfliktException("Usluga više nije objavljena.");
		}
		Instant sada = Instant.now();
		if (zauzeto(p.getTip(), u, sada) >= mesta(p.getTip())) {
			throw new KonfliktException(p.getTip() == TipPromocije.LISTA
					? "Sva mesta (" + mesta(p.getTip()) + ") u ovoj kategoriji u gradu su zauzeta."
					: "Sva mesta (" + mesta(p.getTip()) + ") za „Preporučeno“ u ovom gradu su zauzeta.");
		}
		p.setStatus(StatusPromocije.UKLJUCENA);
		p.setPocetak(sada);
		p.setKraj(sada.plus(Duration.ofDays(p.getDana())));
		p.setOdluceno(sada);
		return uDto(p);
	}

	@Transactional
	public PromocijaDto odbij(Long id, String razlog) {
		Promocija p = naCekanju(pronadji(id));
		p.setStatus(StatusPromocije.ODBIJENA);
		p.setRazlogOdbijanja(razlog.trim());
		p.setOdluceno(Instant.now());
		return uDto(p);
	}

	/** Prevremeno iskljucenje aktivne promocije (npr. greska ili povracaj novca). */
	@Transactional
	public PromocijaDto iskljuci(Long id) {
		Promocija p = pronadji(id);
		Instant sada = Instant.now();
		if (!p.aktivnaU(sada)) {
			throw new KonfliktException("Promocija nije aktivna.");
		}
		p.setKraj(sada);
		return uDto(p);
	}

	// ---------- Pomocne ----------

	private long zauzeto(TipPromocije tip, Usluga u, Instant t) {
		Long kategorija = tip == TipPromocije.LISTA ? u.getKategorija().getId() : null;
		return promocije.zauzeto(tip, u.getGrad().getId(), kategorija, t);
	}

	private Ponudjac ponudjacKorisnika(Long korisnikId) {
		return ponudjaci.findByKorisnikId(korisnikId)
				.orElseThrow(() -> new ZabranjenoException("Samo davalac usluga može da promoviše usluge."));
	}

	private Usluga svoja(Long korisnikId, String slug) {
		Ponudjac pon = ponudjacKorisnika(korisnikId);
		Usluga u = usluge.findBySlug(slug)
				.orElseThrow(() -> new ResourceNotFoundException("Usluga '" + slug + "' nije pronadjena"));
		if (!u.getPonudjac().getId().equals(pon.getId())) {
			throw new ZabranjenoException("Ovo nije vaša usluga.");
		}
		return u;
	}

	private Promocija pronadji(Long id) {
		return promocije.saUslugom(id).orElseThrow(() -> nema(id));
	}

	private static Promocija naCekanju(Promocija p) {
		if (p.getStatus() != StatusPromocije.NA_CEKANJU) {
			throw new KonfliktException("Zahtev za promociju je već rešen.");
		}
		return p;
	}

	private static ResourceNotFoundException nema(Long id) {
		return new ResourceNotFoundException("Promocija " + id + " nije pronadjena");
	}

	private static String naziv(TipPromocije tip) {
		return tip.name().toLowerCase();
	}

	static String status(Promocija p, Instant t) {
		if (p.getStatus() != StatusPromocije.UKLJUCENA) {
			return p.getStatus().name();
		}
		return p.getKraj().isAfter(t) ? "AKTIVNA" : "ISTEKLA";
	}

	private Map<Long, SlikaDto> naslovne(List<Long> ids) {
		return ids.isEmpty() ? Map.of()
				: slike.naslovneSlike(ids).stream().collect(Collectors.toMap(s -> s.getUsluga().getId(),
						ApiMapper::slika, (prva, druga) -> prva));
	}

	private static RezervisanaUslugaDto usluga(Usluga u, SlikaDto slika) {
		return new RezervisanaUslugaDto(u.getSlug(), u.getNaziv(), u.getGrad().getSlug(), u.getKategorija().getSlug(),
				slika);
	}

	private PromocijaDto uDto(Promocija p) {
		return uDto(List.of(p)).getFirst();
	}

	private List<PromocijaDto> uDto(List<Promocija> lista) {
		Instant sada = Instant.now();
		Map<Long, SlikaDto> slika = naslovne(lista.stream().map(p -> p.getUsluga().getId()).filter(Objects::nonNull)
				.distinct().toList());
		return lista.stream().map(p -> {
			Usluga u = p.getUsluga();
			return new PromocijaDto(p.getId(), status(p, sada), naziv(p.getTip()), p.getDana(),
					p.getCenaRsd().longValue(), "PROMO-%06d".formatted(p.getId()), usluga(u, slika.get(u.getId())),
					ApiMapper.ponudjacKratko(u.getPonudjac()), p.getCreatedAt(), p.getPocetak(), p.getKraj(),
					p.getRazlogOdbijanja());
		}).toList();
	}
}
