package com.pasijans.turist.repository;

/**
 * Prosecna ocena i broj recenzija (rezultat agregatnog upita).
 *
 * @param uslugaId usluga na koju se ocena odnosi; null kada je ocena zbirna (npr. za ponudjaca)
 */
public record Ocena(Long uslugaId, Double prosek, Long broj) {
}
