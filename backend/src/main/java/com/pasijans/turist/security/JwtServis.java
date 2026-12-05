package com.pasijans.turist.security;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Component;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.pasijans.turist.entity.Korisnik;

/**
 * Izdaje i proverava JWT tokene (HS256). U tokenu je id korisnika ({@code sub}), vidi docs/API.md, "JWT".
 */
@Component
public class JwtServis {

	private static final String IZDAVAC = "turist";

	private final JwtEncoder enkoder;
	private final JwtDecoder dekoder;
	private final Duration trajanje;

	public JwtServis(@Value("${app.jwt.tajna}") String tajna, @Value("${app.jwt.trajanje-dana}") long trajanjeDana) {
		byte[] bajtovi = tajna.getBytes(StandardCharsets.UTF_8);
		if (bajtovi.length < 32) {
			throw new IllegalStateException("app.jwt.tajna (JWT_TAJNA) mora imati najmanje 32 znaka.");
		}
		SecretKey kljuc = new SecretKeySpec(bajtovi, "HmacSHA256");
		this.enkoder = new NimbusJwtEncoder(new ImmutableSecret<>(kljuc));
		NimbusJwtDecoder d = NimbusJwtDecoder.withSecretKey(kljuc).macAlgorithm(MacAlgorithm.HS256).build();
		// Proverava rok vazenja (exp) i izdavaca.
		d.setJwtValidator(JwtValidators.createDefaultWithIssuer(IZDAVAC));
		this.dekoder = d;
		this.trajanje = Duration.ofDays(trajanjeDana);
	}

	public String izdaj(Korisnik k) {
		Instant sada = Instant.now();
		JwtClaimsSet claims = JwtClaimsSet.builder()
				.issuer(IZDAVAC)
				.subject(String.valueOf(k.getId()))
				.issuedAt(sada)
				.expiresAt(sada.plus(trajanje))
				.build();
		JwsHeader zaglavlje = JwsHeader.with(MacAlgorithm.HS256).build();
		return enkoder.encode(JwtEncoderParameters.from(zaglavlje, claims)).getTokenValue();
	}

	public JwtDecoder dekoder() {
		return dekoder;
	}
}
