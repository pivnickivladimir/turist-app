// Usluge ponuđača i odobravanje usluga (docs/API.md, „/api/ja/usluge“ i „Admin: usluge“).
// Ovi podaci se ne keširaju (menjaju se posle svake izmene i odluke). Posle izmene koja može da utiče na javne
// stranice treba pozvati ocistiKes(['/usluge', '/ponudjaci']).
import { zahtev } from './klijent'

export const mojeUsluge = () => zahtev('/ja/usluge')
export const mojaUsluga = (slug) => zahtev(`/ja/usluge/${slug}`)
export const novaUsluga = (telo) => zahtev('/ja/usluge', { metod: 'POST', telo })
export const izmeniUslugu = (slug, telo) => zahtev(`/ja/usluge/${slug}`, { metod: 'PUT', telo })
export const obrisiUslugu = (slug) => zahtev(`/ja/usluge/${slug}`, { metod: 'DELETE' })

// ---------- Admin ----------

// status: 'NA_CEKANJU' | 'ODOBRENA' | 'ODBIJENA' | '' (sve)
export const adminUsluge = (status) => zahtev(`/admin/usluge${status ? `?status=${status}` : ''}`)
export const adminUsluga = (slug) => zahtev(`/admin/usluge/${slug}`)
export const odobriUslugu = (slug) => zahtev(`/admin/usluge/${slug}/odobri`, { metod: 'POST' })
export const odbijUslugu = (slug, razlog) => zahtev(`/admin/usluge/${slug}/odbij`, { metod: 'POST', telo: { razlog } })

export const NAZIV_STATUSA_USLUGE = {
  NA_CEKANJU: 'Čeka odobrenje',
  ODOBRENA: 'Objavljena',
  ODBIJENA: 'Odbijena',
}
