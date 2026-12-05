// Rezervacije (docs/API.md, „Rezervacije“). Ne keširaju se.
import { zahtev } from './klijent'

// ---------- Turista ----------

export const mojeRezervacije = () => zahtev('/ja/rezervacije')
// telo: { usluga: slug, datum: 'YYYY-MM-DD', brojOsoba, napomena }
export const novaRezervacija = (telo) => zahtev('/ja/rezervacije', { metod: 'POST', telo })
export const otkaziRezervaciju = (id) => zahtev(`/ja/rezervacije/${id}/otkazi`, { metod: 'POST' })
// Demo plaćanje: podaci kartice se ne šalju (ostaju u formi), backend samo beleži plaćanje.
export const platiRezervaciju = (id) => zahtev(`/ja/rezervacije/${id}/plati`, { metod: 'POST' })

// ---------- Ponuđač ----------

export const rezervacijeGostiju = () => zahtev('/ja/ponudjac/rezervacije')
export const prihvatiRezervaciju = (id) => zahtev(`/ja/ponudjac/rezervacije/${id}/prihvati`, { metod: 'POST' })
export const odbijRezervaciju = (id, razlog) =>
  zahtev(`/ja/ponudjac/rezervacije/${id}/odbij`, { metod: 'POST', telo: { razlog } })

// Nazivi statusa: turista i ponuđač ih vide malo drugačije.
export const STATUS_ZA_TURISTU = {
  NA_CEKANJU: 'Čeka ponuđača',
  PRIHVACENA: 'Čeka plaćanje',
  PLACENA: 'Plaćena',
  ODBIJENA: 'Odbijena',
  OTKAZANA: 'Otkazana',
}

export const STATUS_ZA_PONUDJACA = {
  NA_CEKANJU: 'Novi zahtev',
  PRIHVACENA: 'Čeka plaćanje gosta',
  PLACENA: 'Plaćena',
  ODBIJENA: 'Odbijena',
  OTKAZANA: 'Gost otkazao',
}
