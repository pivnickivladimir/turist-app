package com.pasijans.turist.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.pasijans.turist.dto.ApiDto.CenaDto;
import com.pasijans.turist.dto.ApiDto.OcenaDto;
import com.pasijans.turist.dto.ApiDto.RecenzijaDto;
import com.pasijans.turist.dto.ApiDto.SlikaDto;
import com.pasijans.turist.dto.ApiDto.UslugaDto;
import com.pasijans.turist.dto.ApiDto.UslugaKratkoDto;
import com.pasijans.turist.entity.Recenzija;
import com.pasijans.turist.entity.Slika;
import com.pasijans.turist.entity.Usluga;
import com.pasijans.turist.entity.enums.StatusUsluge;
import com.pasijans.turist.exception.ResourceNotFoundException;
import com.pasijans.turist.mapper.ApiMapper;
import com.pasijans.turist.repository.CenovniStepenRepository;
import com.pasijans.turist.repository.Ocena;
import com.pasijans.turist.repository.RecenzijaRepository;
import com.pasijans.turist.repository.SlikaRepository;
import com.pasijans.turist.repository.UslugaRepository;

@Service
@Transactional(readOnly = true)
public class UslugaService {

	private final UslugaRepository usluge;
	private final CenovniStepenRepository cene;
	private final SlikaRepository slike;
	private final RecenzijaRepository recenzije;
	private final PonudjacService ponudjacService;

	public UslugaService(UslugaRepository usluge, CenovniStepenRepository cene, SlikaRepository slike,
			RecenzijaRepository recenzije, PonudjacService ponudjacService) {
		this.usluge = usluge;
		this.cene = cene;
		this.slike = slike;
		this.recenzije = recenzije;
		this.ponudjacService = ponudjacService;
	}

	/**
	 * Aktivne usluge za kartice. Filteri su opcioni (prazno = bez filtera); nepostojeci slug daje praznu listu.
	 * Cene, naslovne slike i ocene se ucitavaju sa po jednim upitom za sve usluge.
	 */
	public List<UslugaKratkoDto> lista(String grad, String kategorija, String ponudjac) {
		return kartice(usluge.pretraga(prazno(grad), prazno(kategorija), prazno(ponudjac)));
	}

	/** Kartice za date usluge, istim redom (grad, kategorija i ponudjac moraju biti vec ucitani). */
	List<UslugaKratkoDto> kartice(List<Usluga> lista) {
		if (lista.isEmpty()) {
			return List.of();
		}
		List<Long> ids = lista.stream().map(Usluga::getId).toList();

		Map<Long, List<CenaDto>> cenePoUslugi = cene.findByUslugaIdInOrderByUslugaIdAscMinLjudiAsc(ids).stream()
				.collect(Collectors.groupingBy(c -> c.getUsluga().getId(),
						Collectors.mapping(ApiMapper::cena, Collectors.toList())));

		Map<Long, SlikaDto> naslovna = slike.naslovneSlike(ids).stream()
				.collect(Collectors.toMap(s -> s.getUsluga().getId(), ApiMapper::slika, (prva, druga) -> prva));

		Map<Long, OcenaDto> ocene = recenzije.oceneUsluga(ids).stream()
				.collect(Collectors.toMap(Ocena::uslugaId, o -> OcenaDto.of(o.prosek(), o.broj())));

		return lista.stream().map(u -> new UslugaKratkoDto(
				u.getId(), u.getSlug(), u.getNaziv(), u.getKategorija().getSlug(), u.getGrad().getSlug(),
				ApiMapper.ponudjacKratko(u.getPonudjac()), u.getKratakOpis(), ApiMapper.trajanje(u.getTrajanje()),
				cenePoUslugi.getOrDefault(u.getId(), List.of()),
				naslovna.containsKey(u.getId()) ? List.of(naslovna.get(u.getId())) : List.of(),
				ocene.getOrDefault(u.getId(), OcenaDto.NEMA)))
				.toList();
	}

	/** Pun oblik jedne aktivne i odobrene usluge; ostale su za javnost 404. */
	public UslugaDto detalj(String slug) {
		Usluga u = usluge.findBySlug(slug)
				.filter(u2 -> u2.isAktivna() && u2.getStatus() == StatusUsluge.ODOBRENA)
				.orElseThrow(() -> new ResourceNotFoundException("Usluga '" + slug + "' nije pronadjena"));

		List<SlikaDto> galerija = slike.findByUslugaIdOrderByRedosledAsc(u.getId()).stream()
				.map(ApiMapper::slika).toList();

		List<Recenzija> rec = recenzije.findByUslugaIdOrderByDatumDesc(u.getId());
		Map<Long, List<SlikaDto>> slikeRecenzija = slike
				.findByRecenzijaUslugaIdOrderByRecenzijaIdAscRedosledAsc(u.getId()).stream()
				.collect(Collectors.groupingBy((Slika s) -> s.getRecenzija().getId(),
						Collectors.mapping(ApiMapper::slika, Collectors.toList())));
		List<RecenzijaDto> recenzijeDto = rec.stream()
				.map(r -> ApiMapper.recenzija(r, slikeRecenzija.getOrDefault(r.getId(), List.of())))
				.toList();

		OcenaDto ocena = OcenaDto.of(
				rec.stream().mapToInt(Recenzija::getOcena).average().orElse(0),
				(long) rec.size());

		return new UslugaDto(
				u.getId(), u.getSlug(), u.getNaziv(), u.getKategorija().getSlug(), u.getGrad().getSlug(),
				ponudjacService.uDto(u.getPonudjac()), u.getKratakOpis(), ApiMapper.trajanje(u.getTrajanje()),
				u.getCene().stream().map(ApiMapper::cena).toList(), galerija, ocena,
				List.copyOf(u.getOpis()), List.copyOf(u.getUkljuceno()), recenzijeDto);
	}

	private static String prazno(String s) {
		return StringUtils.hasText(s) ? s.trim() : null;
	}
}
