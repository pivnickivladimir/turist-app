package com.pasijans.turist.exception;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

import com.pasijans.turist.dto.ApiError;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<ApiError> handleNotFound(ResourceNotFoundException ex) {
		return build(HttpStatus.NOT_FOUND, ex.getMessage());
	}

	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<ApiError> handleBadRequest(IllegalArgumentException ex) {
		return build(HttpStatus.BAD_REQUEST, ex.getMessage());
	}

	/** Telo zahteva nije ispravan JSON (ili nedostaje). */
	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<ApiError> handleNeispravanJson(HttpMessageNotReadableException ex) {
		return build(HttpStatus.BAD_REQUEST, "Telo zahteva nije ispravan JSON.");
	}

	/** Provere iz servisa, sa porukama po poljima. */
	@ExceptionHandler(ValidacijaException.class)
	public ResponseEntity<ApiError> handleValidacija(ValidacijaException ex) {
		HttpStatus status = HttpStatus.BAD_REQUEST;
		return ResponseEntity.status(status)
				.body(new ApiError(Instant.now(), status.value(), status.getReasonPhrase(), ex.getMessage(),
						ex.getPolja()));
	}

	/** Fajl veci od spring.servlet.multipart.max-file-size (10 MB). */
	@ExceptionHandler(MaxUploadSizeExceededException.class)
	public ResponseEntity<ApiError> handlePrevelikFajl(MaxUploadSizeExceededException ex) {
		return build(HttpStatus.BAD_REQUEST, "Fajl je prevelik. Najveća dozvoljena veličina je 10 MB po fajlu.");
	}

	/** Nedostaje obavezan deo multipart zahteva (npr. "podaci"). */
	@ExceptionHandler(MissingServletRequestPartException.class)
	public ResponseEntity<ApiError> handleNedostajeDeo(MissingServletRequestPartException ex) {
		return build(HttpStatus.BAD_REQUEST, "Nedostaje deo zahteva: " + ex.getRequestPartName() + ".");
	}

	@ExceptionHandler(NeovlascenException.class)
	public ResponseEntity<ApiError> handleNeovlascen(NeovlascenException ex) {
		return build(HttpStatus.UNAUTHORIZED, ex.getMessage());
	}

	@ExceptionHandler(ZabranjenoException.class)
	public ResponseEntity<ApiError> handleZabranjeno(ZabranjenoException ex) {
		return build(HttpStatus.FORBIDDEN, ex.getMessage());
	}

	@ExceptionHandler(KonfliktException.class)
	public ResponseEntity<ApiError> handleKonflikt(KonfliktException ex) {
		HttpStatus status = HttpStatus.CONFLICT;
		Map<String, String> polja = ex.getPolje() == null ? Map.of() : Map.of(ex.getPolje(), ex.getMessage());
		return ResponseEntity.status(status)
				.body(new ApiError(Instant.now(), status.value(), status.getReasonPhrase(), ex.getMessage(), polja));
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException ex) {
		Map<String, String> errors = new LinkedHashMap<>();
		ex.getBindingResult().getFieldErrors()
				.forEach(e -> errors.putIfAbsent(e.getField(), e.getDefaultMessage()));
		HttpStatus status = HttpStatus.BAD_REQUEST;
		return ResponseEntity.status(status)
				.body(new ApiError(Instant.now(), status.value(), status.getReasonPhrase(),
						"Validacija nije prosla", errors));
	}

	private ResponseEntity<ApiError> build(HttpStatus status, String message) {
		return ResponseEntity.status(status)
				.body(ApiError.of(status.value(), status.getReasonPhrase(), message));
	}
}
