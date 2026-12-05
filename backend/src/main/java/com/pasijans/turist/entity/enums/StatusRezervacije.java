package com.pasijans.turist.entity.enums;

/**
 * Tok rezervacije: turista salje zahtev (NA_CEKANJU), ponudjac ga prihvata (PRIHVACENA, ceka placanje) ili odbija
 * (ODBIJENA), turista placa karticom (PLACENA). Pre placanja turista moze da otkaze (OTKAZANA).
 */
public enum StatusRezervacije {
	NA_CEKANJU,
	PRIHVACENA,
	PLACENA,
	ODBIJENA,
	OTKAZANA
}
