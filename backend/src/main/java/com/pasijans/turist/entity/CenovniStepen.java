package com.pasijans.turist.entity;

import java.math.BigDecimal;

import com.pasijans.turist.entity.enums.JedinicaCene;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Cena za odredjeni broj ljudi, npr. "2-5 osoba: 2800 RSD po osobi".
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "cenovni_stepen")
public class CenovniStepen extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "usluga_id", nullable = false)
	private Usluga usluga;

	/** Tekst za prikaz, npr. "Grupa 6-15". */
	@Column(nullable = false, length = 60)
	private String oznaka;

	@Column(nullable = false)
	private Integer minLjudi;

	@Column(nullable = false)
	private Integer maxLjudi;

	/** Iznos uvek u dinarima; frontend preracunava u izabranu valutu. */
	@Column(nullable = false, precision = 12, scale = 2)
	private BigDecimal iznosRsd;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 10)
	private JedinicaCene po;
}
