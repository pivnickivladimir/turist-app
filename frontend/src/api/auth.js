// Nalozi i prijava (docs/API.md, „Nalozi i prijava“).
import { zahtev } from './klijent'

// Odgovor prijave i registracije: { token, korisnik }.
export const registracija = (podaci) => zahtev('/auth/registracija', { metod: 'POST', telo: podaci })

export const prijava = (podaci) => zahtev('/auth/prijava', { metod: 'POST', telo: podaci })

// Trenutno prijavljeni korisnik (za proveru sačuvanog tokena). 401 = token više ne važi.
export const ja = () => zahtev('/auth/ja')

// Izmena profila: { ime, prezime, telefon } -> Korisnik.
export const izmeniProfil = (podaci) => zahtev('/auth/ja', { metod: 'PUT', telo: podaci })

// Promena lozinke: { trenutna, nova } -> 204 (token i dalje važi).
export const promeniLozinku = (podaci) => zahtev('/auth/ja/lozinka', { metod: 'PUT', telo: podaci })

// "Ime Prezime" za prikaz; stari nalozi nemaju prezime (ime je tada puno ime).
export const punoIme = (k) => (k.prezime ? `${k.ime} ${k.prezime}` : k.ime)
