package com.pasijans.turist.mapper;

import java.math.BigDecimal;
import java.time.ZoneOffset;
import java.util.List;

import com.pasijans.turist.dto.ApiDto.CenaDto;
import com.pasijans.turist.dto.ApiDto.GradDto;
import com.pasijans.turist.dto.ApiDto.KategorijaDto;
import com.pasijans.turist.dto.ApiDto.OcenaDto;
import com.pasijans.turist.dto.ApiDto.PonudjacDto;
import com.pasijans.turist.dto.ApiDto.PonudjacKratkoDto;
import com.pasijans.turist.dto.ApiDto.RecenzijaDto;
import com.pasijans.turist.dto.ApiDto.SlikaDto;
import com.pasijans.turist.dto.ApiDto.TrajanjeDto;
import com.pasijans.turist.entity.CenovniStepen;
import com.pasijans.turist.entity.Grad;
import com.pasijans.turist.entity.Kategorija;
import com.pasijans.turist.entity.Ponudjac;
import com.pasijans.turist.entity.Recenzija;
import com.pasijans.turist.entity.Slika;
import com.pasijans.turist.entity.Trajanje;
import com.pasijans.turist.entity.enums.JedinicaCene;
import com.pasijans.turist.entity.enums.JedinicaTrajanja;

/**
 * Pretvara entitete u oblike iz docs/API.md. Mora se pozivati unutar transakcije (lenje veze).
 */
public final class ApiMapper {

	private ApiMapper() {
	}

	public static GradDto grad(Grad g) {
		return new GradDto(g.getId(), g.getSlug(), g.getNaziv(), g.getWikiNaslov(), g.getLat(), g.getLng());
	}

	public static KategorijaDto kategorija(Kategorija k) {
		return new KategorijaDto(k.getSlug(), k.getNaziv(), k.getJednina(), k.getIkona());
	}

	public static PonudjacDto ponudjac(Ponudjac p, OcenaDto ocena) {
		Integer clanOd = p.getCreatedAt() == null ? null : p.getCreatedAt().atZone(ZoneOffset.UTC).getYear();
		return new PonudjacDto(p.getId(), p.getSlug(), p.getIme(), p.getGrad().getSlug(), p.getZanimanje(),
				p.getOpis(), List.copyOf(p.getJezici()), clanOd, p.isVerifikovan(), p.getBoja(), ocena);
	}

	public static PonudjacKratkoDto ponudjacKratko(Ponudjac p) {
		return new PonudjacKratkoDto(p.getSlug(), p.getIme(), p.getBoja(), p.isVerifikovan());
	}

	public static TrajanjeDto trajanje(Trajanje t) {
		return new TrajanjeDto(broj(t.getVrednost()), jedinica(t.getJedinica()), t.isMinimum());
	}

	public static CenaDto cena(CenovniStepen c) {
		return new CenaDto(c.getOznaka(), c.getMinLjudi(), c.getMaxLjudi(),
				c.getIznosRsd().setScale(0, java.math.RoundingMode.HALF_UP).longValueExact(), jedinica(c.getPo()));
	}

	public static SlikaDto slika(Slika s) {
		return new SlikaDto(s.getUrl(), s.getAutor(), s.getLicenca(), s.getIzvor());
	}

	public static RecenzijaDto recenzija(Recenzija r, List<SlikaDto> slike) {
		return new RecenzijaDto(r.getId(), r.getAutor(), r.getZemlja(), r.getDatum(), r.getOcena(), r.getTekst(),
				slike);
	}

	/** 3.0 -> 3 (Integer), 3.5 -> 3.5 (Double), da JSON izgleda kao u ugovoru. */
	static Number broj(BigDecimal v) {
		BigDecimal bez = v.stripTrailingZeros();
		return bez.scale() <= 0 ? (Number) bez.intValueExact() : (Number) bez.doubleValue();
	}

	static String jedinica(JedinicaTrajanja j) {
		return switch (j) {
			case SAT -> "h";
			case DAN -> "dan";
			case NOC -> "noc";
		};
	}

	public static String jedinica(JedinicaCene j) {
		return switch (j) {
			case OSOBA -> "osoba";
			case GRUPA -> "grupa";
			case NOC -> "noc";
		};
	}
}
