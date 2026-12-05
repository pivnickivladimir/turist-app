package com.pasijans.turist.service;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import com.pasijans.turist.dto.ApiDto.UgovorDto;

/**
 * Ugovor koji davalac usluga prihvata uz zahtev. Tekst je u {@code resources/ugovor/ugovor-ponudjaca-<verzija>.txt}
 * (prvi red je naslov, pasusi su odvojeni praznim redom).
 * <p>
 * Kad se tekst menja: NE menjaj postojeci fajl, nego dodaj novi sa sledecom verzijom i promeni {@link #VERZIJA}.
 * Tako uz svaki zahtev ostaje tacno onaj tekst koji je korisnik prihvatio.
 */
@Service
public class UgovorService {

	public static final String VERZIJA = "1";

	private final UgovorDto ugovor;

	public UgovorService() {
		this.ugovor = ucitaj(VERZIJA);
	}

	public UgovorDto trenutni() {
		return ugovor;
	}

	private static UgovorDto ucitaj(String verzija) {
		ClassPathResource r = new ClassPathResource("ugovor/ugovor-ponudjaca-" + verzija + ".txt");
		try (InputStream in = r.getInputStream()) {
			String tekst = new String(in.readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n").strip();
			List<String> delovi = Arrays.stream(tekst.split("\n\\s*\n")).map(String::strip).toList();
			return new UgovorDto(verzija, delovi.getFirst(), delovi.subList(1, delovi.size()));
		} catch (IOException e) {
			throw new UncheckedIOException("Ugovor verzije " + verzija + " nije pronadjen", e);
		}
	}
}
