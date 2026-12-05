package com.pasijans.turist.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.pasijans.turist.dto.ApiDto.KontaktDto;
import com.pasijans.turist.dto.ApiDto.RezervacijaDto;
import com.pasijans.turist.dto.ApiDto.RezervisanaUslugaDto;
import com.pasijans.turist.dto.ApiDto.SlikaDto;
import com.pasijans.turist.dto.ZahtevDto.RezervacijaZahtev;
import com.pasijans.turist.entity.CenovniStepen;
import com.pasijans.turist.entity.Korisnik;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.entity.Rezervacija;
import com.pasijans.turist.entity.Usluga;
import com.pasijans.turist.entity.enums.JedinicaCene;
import com.pasijans.turist.entity.enums.StatusRezervacije;
import com.pasijans.turist.entity.enums.StatusUsluge;
import com.pasijans.turist.exception.KonfliktException;
import com.pasijans.turist.exception.ResourceNotFoundException;
import com.pasijans.turist.exception.ValidacijaException;
import com.pasijans.turist.exception.ZabranjenoException;
import com.pasijans.turist.mapper.ApiMapper;
import com.pasijans.turist.repository.KorisnikRepository;
import com.pasijans.turist.repository.PonudjacRepository;
import com.pasijans.turist.repository.RezervacijaRepository;
import com.pasijans.turist.repository.SlikaRepository;
import com.pasijans.turist.repository.UslugaRepository;

/**
 * Rezervacije (docs/API.md, "Rezervacije"): turista salje zahtev, ponudjac prihvata ili odbija, turista placa.
 * Placanje je za sada demo: kartica se ne proverava i njeni podaci ne stizu na server.
 */
@Service
@Transactional(readOnly = true)
public class RezervacijeService {

	private static final ZoneId BEOGRAD = ZoneId.of("Europe/Belgrade");

	private final RezervacijaRepository rezervacije;
	private final UslugaRepository usluge;
	private final KorisnikRepository korisnici;
	private final PonudjacRepository ponudjaci;
	private final SlikaRepository slike;

	public RezervacijeService(RezervacijaRepository rezervacije, UslugaRepository usluge,
			KorisnikRepository korisnici, PonudjacRepository ponudjaci, SlikaRepository slike) {
		this.rezervacije = rezervacije;
		this.usluge = usluge;
		this.korisnici = korisnici;
		this.ponudjaci = ponudjaci;
		this.slike = slike;
	}

	// ---------- Turista ----------

	public List<RezervacijaDto> moje(Long korisnikId) {
		return uDto(rezervacije.findByKorisnikIdOrderByCreatedAtDescIdDesc(korisnikId));
	}

	@Transactional
	public RezervacijaDto nova(Long korisnikId, RezervacijaZahtev z) {
		Usluga u = usluge.findBySlug(z.usluga().trim())
				.filter(x -> x.isAktivna() && x.getStatus() == StatusUsluge.ODOBRENA)
				.orElseThrow(() -> new ResourceNotFoundException("Usluga '" + z.usluga() + "' nije pronadjena"));
		Ponudjac p = u.getPonudjac();
		if (p.getKorisnik() != null && p.getKorisnik().getId().equals(korisnikId)) {
			throw new ValidacijaException(Map.of("usluga", "Ne možete rezervisati svoju uslugu."));
		}

		LocalDate danas = LocalDate.now(BEOGRAD);
		if (!z.datum().isAfter(danas)) {
			throw new ValidacijaException(Map.of("datum", "Izaberite datum od sutra nadalje."));
		}
		if (z.datum().isAfter(danas.plusYears(1))) {
			throw new ValidacijaException(Map.of("datum", "Rezervacija je moguća najviše godinu dana unapred."));
		}

		CenovniStepen stepen = stepenZa(u, z.brojOsoba());
		BigDecimal ukupno = stepen.getPo() == JedinicaCene.OSOBA
				? stepen.getIznosRsd().multiply(BigDecimal.valueOf(z.brojOsoba()))
				: stepen.getIznosRsd();

		Korisnik k = korisnici.getReferenceById(korisnikId);
		Rezervacija r = new Rezervacija();
		r.setKorisnik(k);
		r.setUsluga(u);
		r.setPonudjac(p);
		r.setNazivUsluge(u.getNaziv());
		r.setDatum(z.datum());
		r.setBrojOsoba(z.brojOsoba());
		r.setNapomena(StringUtils.hasText(z.napomena()) ? z.napomena().trim() : null);
		r.setOznakaStepena(stepen.getOznaka());
		r.setCenaStepenaRsd(stepen.getIznosRsd());
		r.setPo(stepen.getPo());
		r.setUkupnoRsd(ukupno);
		r.setStatus(StatusRezervacije.NA_CEKANJU);
		return uDto(rezervacije.save(r));
	}

	/** Turista otkazuje pre placanja (na cekanju ili prihvacenu). */
	@Transactional
	public RezervacijaDto otkazi(Long korisnikId, Long id) {
		Rezervacija r = turistina(korisnikId, id);
		if (r.getStatus() != StatusRezervacije.NA_CEKANJU && r.getStatus() != StatusRezervacije.PRIHVACENA) {
			throw new KonfliktException(r.getStatus() == StatusRezervacije.PLACENA
					? "Plaćena rezervacija se za sada ne može otkazati preko sajta."
					: "Rezervacija je već zatvorena.");
		}
		r.setStatus(StatusRezervacije.OTKAZANA);
		r.setOtkazano(Instant.now());
		return uDto(r);
	}

	/**
	 * Demo placanje: uspeva uvek, bez podataka kartice. Pravo placanje ce ovde pozvati platni servis.
	 */
	@Transactional
	public RezervacijaDto plati(Long korisnikId, Long id) {
		Rezervacija r = turistina(korisnikId, id);
		if (r.getStatus() == StatusRezervacije.NA_CEKANJU) {
			throw new KonfliktException("Plaćanje je moguće tek kad ponuđač prihvati zahtev.");
		}
		if (r.getStatus() != StatusRezervacije.PRIHVACENA) {
			throw new KonfliktException(r.getStatus() == StatusRezervacije.PLACENA
					? "Rezervacija je već plaćena."
					: "Rezervacija je zatvorena.");
		}
		if (r.getDatum().isBefore(LocalDate.now(BEOGRAD))) {
			throw new KonfliktException("Datum rezervacije je prošao.");
		}
		r.setStatus(StatusRezervacije.PLACENA);
		r.setPlaceno(Instant.now());
		r.setPlacanjeRef("DEMO-%06d".formatted(r.getId()));
		return uDto(r);
	}

	// ---------- Ponudjac ----------

	public List<RezervacijaDto> zaPonudjaca(Long korisnikId) {
		return uDto(rezervacije.findByPonudjacIdOrderByCreatedAtDescIdDesc(ponudjacKorisnika(korisnikId).getId()));
	}

	@Transactional
	public RezervacijaDto prihvati(Long korisnikId, Long id) {
		Rezervacija r = naCekanju(ponudjaceva(korisnikId, id));
		r.setStatus(StatusRezervacije.PRIHVACENA);
		r.setOdluceno(Instant.now());
		return uDto(r);
	}

	@Transactional
	public RezervacijaDto odbij(Long korisnikId, Long id, String razlog) {
		Rezervacija r = naCekanju(ponudjaceva(korisnikId, id));
		r.setStatus(StatusRezervacije.ODBIJENA);
		r.setRazlogOdbijanja(razlog.trim());
		r.setOdluceno(Instant.now());
		return uDto(r);
	}

	// ---------- Pomocne ----------

	/** Stepen koji vazi za broj osoba; ako ga nema, poruka sa dozvoljenim opsegom. */
	private static CenovniStepen stepenZa(Usluga u, int brojOsoba) {
		List<CenovniStepen> cene = u.getCene();
		return cene.stream()
				.filter(c -> brojOsoba >= c.getMinLjudi() && brojOsoba <= c.getMaxLjudi())
				.findFirst()
				.orElseThrow(() -> {
					if (cene.isEmpty()) {
						return new ValidacijaException(Map.of("brojOsoba", "Usluga još nema cene."));
					}
					int min = cene.stream().mapToInt(CenovniStepen::getMinLjudi).min().orElse(1);
					int max = cene.stream().mapToInt(CenovniStepen::getMaxLjudi).max().orElse(1);
					return new ValidacijaException(
							Map.of("brojOsoba", "Za ovu uslugu broj osoba je od %d do %d.".formatted(min, max)));
				});
	}

	private Rezervacija turistina(Long korisnikId, Long id) {
		return rezervacije.findWithSveById(id)
				.filter(r -> r.getKorisnik().getId().equals(korisnikId))
				.orElseThrow(() -> nema(id));
	}

	private Rezervacija ponudjaceva(Long korisnikId, Long id) {
		Ponudjac p = ponudjacKorisnika(korisnikId);
		return rezervacije.findWithSveById(id)
				.filter(r -> r.getPonudjac().getId().equals(p.getId()))
				.orElseThrow(() -> nema(id));
	}

	private Ponudjac ponudjacKorisnika(Long korisnikId) {
		return ponudjaci.findByKorisnikId(korisnikId)
				.orElseThrow(() -> new ZabranjenoException("Samo davalac usluga ima zahteve za rezervaciju."));
	}

	private static Rezervacija naCekanju(Rezervacija r) {
		if (r.getStatus() != StatusRezervacije.NA_CEKANJU) {
			throw new KonfliktException(r.getStatus() == StatusRezervacije.OTKAZANA
					? "Turista je otkazao ovaj zahtev."
					: "Zahtev je već rešen.");
		}
		return r;
	}

	private static ResourceNotFoundException nema(Long id) {
		return new ResourceNotFoundException("Rezervacija " + id + " nije pronadjena");
	}

	private RezervacijaDto uDto(Rezervacija r) {
		return uDto(List.of(r)).getFirst();
	}

	/** Naslovne slike se ucitavaju jednim upitom za sve rezervacije. */
	private List<RezervacijaDto> uDto(List<Rezervacija> lista) {
		List<Long> ids = lista.stream().map(Rezervacija::getUsluga).filter(Objects::nonNull).map(Usluga::getId)
				.distinct().toList();
		Map<Long, SlikaDto> naslovna = ids.isEmpty() ? Map.of()
				: slike.naslovneSlike(ids).stream().collect(Collectors.toMap(s -> s.getUsluga().getId(),
						ApiMapper::slika, (prva, druga) -> prva));

		return lista.stream().map(r -> {
			Usluga u = r.getUsluga();
			RezervisanaUslugaDto usluga = u == null
					? new RezervisanaUslugaDto(null, r.getNazivUsluge(), null, null, null)
					: new RezervisanaUslugaDto(u.getSlug(), r.getNazivUsluge(), u.getGrad().getSlug(),
							u.getKategorija().getSlug(), naslovna.get(u.getId()));
			Korisnik k = r.getKorisnik();
			return new RezervacijaDto(r.getId(), r.getStatus().name(), usluga,
					ApiMapper.ponudjacKratko(r.getPonudjac()), new KontaktDto(k.punoIme(), k.getEmail(), k.getTelefon()),
					r.getDatum(), r.getBrojOsoba(), r.getNapomena(), r.getOznakaStepena(), dinari(r.getCenaStepenaRsd()),
					ApiMapper.jedinica(r.getPo()), dinari(r.getUkupnoRsd()), r.getRazlogOdbijanja(), r.getCreatedAt(),
					r.getOdluceno(), r.getPlaceno(), r.getPlacanjeRef());
		}).toList();
	}

	private static long dinari(BigDecimal iznos) {
		return iznos.setScale(0, RoundingMode.HALF_UP).longValueExact();
	}
}
