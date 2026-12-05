package com.pasijans.turist.security;

import java.util.List;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import com.pasijans.turist.entity.Korisnik;
import com.pasijans.turist.repository.KorisnikRepository;

/**
 * Pravi prijavu iz vazeceg tokena. Uloge se citaju iz BAZE (ne iz tokena), pa nova uloga
 * (npr. PONUDJAC posle odobrenja) vazi odmah, bez ponovne prijave. Uloga X postaje ROLE_X
 * ({@code hasRole("ADMIN")} u SecurityConfig).
 */
@Component
public class KorisnikJwtKonverter implements Converter<Jwt, AbstractAuthenticationToken> {

	private final KorisnikRepository korisnici;

	public KorisnikJwtKonverter(KorisnikRepository korisnici) {
		this.korisnici = korisnici;
	}

	@Override
	public AbstractAuthenticationToken convert(Jwt jwt) {
		Long id;
		try {
			id = Long.valueOf(jwt.getSubject());
		} catch (NumberFormatException e) {
			throw new InvalidBearerTokenException("Neispravan token");
		}
		Korisnik k = korisnici.findById(id)
				.orElseThrow(() -> new InvalidBearerTokenException("Nalog vise ne postoji"));
		List<SimpleGrantedAuthority> prava = k.getUloge().stream()
				.map(u -> new SimpleGrantedAuthority("ROLE_" + u.name()))
				.toList();
		return new JwtAuthenticationToken(jwt, prava, jwt.getSubject());
	}
}
