// Nalozi i prijava (docs/API.md, „Nalozi i prijava“).
import { zahtev } from './klijent'

// Odgovor prijave i registracije: { token, korisnik }.
export const registracija = (podaci) => zahtev('/auth/registracija', { metod: 'POST', telo: podaci })

export const prijava = (podaci) => zahtev('/auth/prijava', { metod: 'POST', telo: podaci })

// Trenutno prijavljeni korisnik (za proveru sačuvanog tokena). 401 = token više ne važi.
export const ja = () => zahtev('/auth/ja')
