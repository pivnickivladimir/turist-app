package com.pasijans.turist.entity;

import java.math.BigDecimal;

import com.pasijans.turist.entity.enums.JedinicaTrajanja;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Trajanje usluge, npr. 3,5 sata, ceo dan ili "min. 2 noci". Cuva se u kolonama tabele usluga.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Embeddable
public class Trajanje {

	@Column(name = "trajanje_vrednost", nullable = false, precision = 5, scale = 1)
	private BigDecimal vrednost;

	@Enumerated(EnumType.STRING)
	@Column(name = "trajanje_jedinica", nullable = false, length = 10)
	private JedinicaTrajanja jedinica;

	/** Ako je true, vrednost je minimum (npr. "min. 2 noci"). */
	@Column(name = "trajanje_minimum", nullable = false)
	private boolean minimum = false;
}
