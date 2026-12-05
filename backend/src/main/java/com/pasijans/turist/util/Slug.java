package com.pasijans.turist.util;

import java.text.Normalizer;
import java.util.Locale;
import java.util.function.Predicate;

/** Slug za URL od naziva: "Đerdap i Golubac" -> "djerdap-i-golubac", jedinstven uz dodatak "-2", "-3"... */
public final class Slug {

	private static final int NAJVISE = 70;

	private Slug() {
	}

	/**
	 * @param tekst         naziv od kog se pravi slug
	 * @param podrazumevani slug kad od teksta ne ostane nista (npr. samo znakovi)
	 * @param zauzet        provera da li slug vec postoji
	 */
	public static String jedinstven(String tekst, String podrazumevani, Predicate<String> zauzet) {
		String s = tekst.toLowerCase(Locale.ROOT).replace("đ", "dj");
		s = Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
		s = s.replaceAll("[^a-z0-9]+", "-").replaceAll("(^-+|-+$)", "");
		if (s.length() > NAJVISE) {
			s = s.substring(0, NAJVISE).replaceAll("-+$", "");
		}
		if (s.isEmpty()) {
			s = podrazumevani;
		}
		String kandidat = s;
		for (int i = 2; zauzet.test(kandidat); i++) {
			kandidat = s + "-" + i;
		}
		return kandidat;
	}
}
