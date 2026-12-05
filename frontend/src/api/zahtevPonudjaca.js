// Zahtev da korisnik postane davalac usluga i odluka admina (docs/API.md, „Zahtev ponuđača“).
// Ovi podaci se ne keširaju: menjaju se posle svake odluke.
import { zahtev } from './klijent'

// Poslednji zahtev prijavljenog korisnika, ili null ako ga nema (204).
export const mojZahtev = () => zahtev('/ja/zahtev-ponudjaca')

// podaci: polja forme (JSON deo "podaci"); fajlovi: { licnaKarta, uverenje, izvodApr } (File ili null).
export function posaljiZahtev(podaci, fajlovi) {
  const forma = new FormData()
  forma.append('podaci', new Blob([JSON.stringify(podaci)], { type: 'application/json' }))
  for (const [ime, fajl] of Object.entries(fajlovi)) {
    if (fajl) forma.append(ime, fajl)
  }
  return zahtev('/ja/zahtev-ponudjaca', { metod: 'POST', telo: forma })
}

// ---------- Admin ----------

// status: 'NA_CEKANJU' | 'ODOBREN' | 'ODBIJEN' | '' (svi)
export const adminZahtevi = (status) => zahtev(`/admin/zahtevi${status ? `?status=${status}` : ''}`)
export const adminZahtev = (id) => zahtev(`/admin/zahtevi/${id}`)
export const adminDokument = (id, dokumentId) => zahtev(`/admin/zahtevi/${id}/dokumenti/${dokumentId}`, { kao: 'blob' })
export const odobriZahtev = (id) => zahtev(`/admin/zahtevi/${id}/odobri`, { metod: 'POST' })
export const odbijZahtev = (id, razlog) => zahtev(`/admin/zahtevi/${id}/odbij`, { metod: 'POST', telo: { razlog } })

// Najveća veličina jednog fajla (kao na backendu: spring.servlet.multipart.max-file-size).
export const NAJVECI_FAJL = 10 * 1024 * 1024

export const NAZIV_DOKUMENTA = {
  LICNA_KARTA: 'Lična karta',
  UVERENJE_O_NEKAZNJAVANJU: 'Uverenje o nekažnjavanju',
  IZVOD_APR: 'Izvod iz APR-a',
}

export const NAZIV_STATUSA = {
  NA_CEKANJU: 'Na čekanju',
  ODOBREN: 'Odobren',
  ODBIJEN: 'Odbijen',
}
