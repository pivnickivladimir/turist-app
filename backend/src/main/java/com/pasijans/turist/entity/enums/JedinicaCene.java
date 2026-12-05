package com.pasijans.turist.entity.enums;

/**
 * Na sta se odnosi iznos cenovnog stepena (frontend: 'osoba' | 'grupa' | 'noc').
 */
public enum JedinicaCene {
	/** Iznos se mnozi brojem osoba. */
	OSOBA,
	/** Iznos vazi za celu grupu. */
	GRUPA,
	/** Iznos vazi za jednu noc (visednevne ture). */
	NOC
}
