package com.pasijans.turist.entity;

import java.math.BigDecimal;
import java.time.Instant;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import com.pasijans.turist.entity.enums.StatusPromocije;
import com.pasijans.turist.entity.enums.TipPromocije;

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
 * Placena promocija usluge. Cena se cuva pri slanju zahteva (cenik se moze promeniti).
 * {@code createdAt} je vreme zahteva. Brise se zajedno sa uslugom.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "promocija")
public class Promocija extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "usluga_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private Usluga usluga;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 10)
	private TipPromocije tip;

	/** Trajanje u danima (7 ili 30). */
	@Column(nullable = false)
	private Integer dana;

	@Column(nullable = false, precision = 12, scale = 2)
	private BigDecimal cenaRsd;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private StatusPromocije status = StatusPromocije.NA_CEKANJU;

	/** Od kad vazi (kad je admin ukljucio). */
	private Instant pocetak;

	/** Do kad vazi; admin moze ranije da iskljuci (kraj = tada). */
	private Instant kraj;

	@Column(length = 500)
	private String razlogOdbijanja;

	/** Kad je admin ukljucio ili odbio. */
	private Instant odluceno;

	public boolean aktivnaU(Instant t) {
		return status == StatusPromocije.UKLJUCENA && pocetak != null && !pocetak.isAfter(t) && kraj.isAfter(t);
	}
}
