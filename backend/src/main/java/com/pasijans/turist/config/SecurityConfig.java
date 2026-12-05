package com.pasijans.turist.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.DefaultBearerTokenResolver;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.pasijans.turist.security.GreskaPristupa;
import com.pasijans.turist.security.JwtServis;
import com.pasijans.turist.security.KorisnikJwtKonverter;

/**
 * Stateless JWT prijava (docs/API.md, "Nalozi i prijava"): token stize kao {@code Authorization: Bearer ...}.
 * Javni endpointi rade bez prijave, sve ostalo trazi vazeci token (401). /api/admin/** trazi ulogu ADMIN,
 * a /api/ja/usluge ulogu PONUDJAC (inace 403).
 * Uloge se citaju iz baze pri svakom zahtevu (KorisnikJwtKonverter).
 */
@Configuration
public class SecurityConfig {

	private static final PathPatternRequestMatcher.Builder PUTANJA = PathPatternRequestMatcher.withDefaults();

	/** Endpointi koji rade bez prijave. */
	private static final RequestMatcher JAVNO = new OrRequestMatcher(
			PUTANJA.matcher("/error"),
			PUTANJA.matcher(HttpMethod.GET, "/api/health"),
			PUTANJA.matcher(HttpMethod.POST, "/api/auth/registracija"),
			PUTANJA.matcher(HttpMethod.POST, "/api/auth/prijava"),
			PUTANJA.matcher(HttpMethod.GET, "/api/gradovi/**"),
			PUTANJA.matcher(HttpMethod.GET, "/api/kategorije/**"),
			PUTANJA.matcher(HttpMethod.GET, "/api/usluge/**"),
			PUTANJA.matcher(HttpMethod.GET, "/api/ponudjaci/**"),
			PUTANJA.matcher(HttpMethod.GET, "/api/promocije"),
			PUTANJA.matcher(HttpMethod.GET, "/api/ugovor-ponudjaca"));

	@Value("${app.cors.allowed-origins}")
	private List<String> allowedOrigins;

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http, GreskaPristupa greska,
			KorisnikJwtKonverter konverter) throws Exception {
		http
				.csrf(AbstractHttpConfigurer::disable)
				.cors(Customizer.withDefaults())
				.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.authorizeHttpRequests(auth -> auth
						.requestMatchers(JAVNO).permitAll()
						.requestMatchers("/api/admin/**").hasRole("ADMIN")
						.requestMatchers("/api/ja/usluge", "/api/ja/usluge/**", "/api/ja/ponudjac/**").hasRole("PONUDJAC")
						.anyRequest().authenticated())
				.oauth2ResourceServer(o -> o
						.jwt(j -> j.jwtAuthenticationConverter(konverter))
						.authenticationEntryPoint(greska)
						.accessDeniedHandler(greska))
				.exceptionHandling(e -> e
						.authenticationEntryPoint(greska)
						.accessDeniedHandler(greska));
		return http.build();
	}

	@Bean
	public JwtDecoder jwtDecoder(JwtServis jwt) {
		return jwt.dekoder();
	}

	/**
	 * Frontend salje token uz svaki zahtev. Na javnim endpointima ga ignorisemo, da istekao token
	 * ne bi pokvario javne stranice (inace bi i GET /api/gradovi vratio 401).
	 */
	@Bean
	public BearerTokenResolver bearerTokenResolver() {
		DefaultBearerTokenResolver podrazumevani = new DefaultBearerTokenResolver();
		return request -> JAVNO.matches(request) ? null : podrazumevani.resolve(request);
	}

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	public CorsConfigurationSource corsConfigurationSource() {
		CorsConfiguration config = new CorsConfiguration();
		config.setAllowedOrigins(allowedOrigins);
		config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
		config.setAllowedHeaders(List.of("*"));
		config.setAllowCredentials(true);

		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/**", config);
		return source;
	}
}
