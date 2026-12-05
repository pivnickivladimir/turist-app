// Omiljene usluge prijavljenog korisnika (docs/API.md, „Omiljene“). Ne keširaju se.
import { zahtev } from './klijent'

// UslugaKratko[], poslednje dodata prva (samo javne usluge).
export const omiljene = () => zahtev('/ja/omiljene')
export const dodajOmiljenu = (slug) => zahtev(`/ja/omiljene/${slug}`, { metod: 'PUT' })
export const ukloniOmiljenu = (slug) => zahtev(`/ja/omiljene/${slug}`, { metod: 'DELETE' })
