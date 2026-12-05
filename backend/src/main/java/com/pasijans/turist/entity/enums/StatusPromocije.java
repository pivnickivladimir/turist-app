package com.pasijans.turist.entity.enums;

/**
 * Status zahteva za promociju. Ponudjac salje zahtev (NA_CEKANJU) i uplacuje, admin posle uplate ukljucuje
 * (UKLJUCENA, vazi od {@code pocetak} do {@code kraj}) ili odbija. Pre ukljucenja ponudjac moze da otkaze.
 * "Aktivna" i "istekla" se racunaju iz vremena (ApiDto.PromocijaDto.status).
 */
public enum StatusPromocije {
	NA_CEKANJU,
	UKLJUCENA,
	ODBIJENA,
	OTKAZANA
}
