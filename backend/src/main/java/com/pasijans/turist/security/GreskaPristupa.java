package com.pasijans.turist.security;

import java.io.IOException;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import com.pasijans.turist.dto.ApiError;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.json.JsonMapper;

/**
 * 401 i 403 iz Spring Security-ja vraca u istom obliku kao ostale greske ({@link ApiError}),
 * da bi frontend mogao da procita poruku.
 */
@Component
public class GreskaPristupa implements AuthenticationEntryPoint, AccessDeniedHandler {

	private final JsonMapper jsonMapper;

	public GreskaPristupa(JsonMapper jsonMapper) {
		this.jsonMapper = jsonMapper;
	}

	/** 401: nema tokena, ili je token nevazeci ili istekao. */
	@Override
	public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException ex)
			throws IOException {
		boolean imaToken = request.getHeader(HttpHeaders.AUTHORIZATION) != null;
		response.setHeader(HttpHeaders.WWW_AUTHENTICATE, "Bearer");
		posalji(response, HttpStatus.UNAUTHORIZED,
				imaToken ? "Prijava je istekla ili nije važeća. Prijavite se ponovo." : "Potrebna je prijava.");
	}

	/** 403: prijavljen je, ali nema pravo na ovaj resurs. */
	@Override
	public void handle(HttpServletRequest request, HttpServletResponse response, AccessDeniedException ex)
			throws IOException {
		posalji(response, HttpStatus.FORBIDDEN, "Nemate pravo pristupa.");
	}

	private void posalji(HttpServletResponse response, HttpStatus status, String poruka) throws IOException {
		response.setStatus(status.value());
		response.setContentType(MediaType.APPLICATION_JSON_VALUE);
		response.setCharacterEncoding("UTF-8");
		jsonMapper.writeValue(response.getOutputStream(), ApiError.of(status.value(), status.getReasonPhrase(), poruka));
	}
}
