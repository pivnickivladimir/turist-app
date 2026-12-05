package com.pasijans.turist.seed;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.pasijans.turist.entity.enums.JedinicaCene;
import com.pasijans.turist.entity.enums.JedinicaTrajanja;

/**
 * Oblik fajla seed/demo-podaci.json. Veze izmedju zapisa idu preko slug-a.
 */
public record DemoPodaci(
		List<KategorijaZapis> kategorije,
		List<GradZapis> gradovi,
		List<PonudjacZapis> ponudjaci,
		List<UslugaZapis> usluge) {

	public record KategorijaZapis(String slug, String naziv, String jednina, String ikona) {
	}

	public record GradZapis(String slug, String naziv, String wikiNaslov, Double lat, Double lng) {
	}

	public record PonudjacZapis(String slug, String ime, String grad, String zanimanje, String opis,
			List<String> jezici, boolean verifikovan, String boja, Integer clanOd) {
	}

	public record UslugaZapis(String slug, String naziv, String kategorija, String grad, String ponudjac,
			String kratakOpis, List<String> opis, TrajanjeZapis trajanje, List<String> ukljuceno,
			List<CenaZapis> cene, List<SlikaZapis> slike, List<RecenzijaZapis> recenzije) {
	}

	public record TrajanjeZapis(BigDecimal vrednost, JedinicaTrajanja jedinica, boolean minimum) {
	}

	public record CenaZapis(String oznaka, Integer minLjudi, Integer maxLjudi, BigDecimal iznosRsd, JedinicaCene po) {
	}

	public record SlikaZapis(String url, String autor, String licenca, String izvor) {
	}

	public record RecenzijaZapis(String autor, String zemlja, LocalDate datum, Integer ocena, String tekst,
			List<SlikaZapis> slike) {
	}
}
