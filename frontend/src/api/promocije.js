// Plaćena promocija (docs/API.md, „Promocija“). Javni prikaz ide kroz usePromovisane u api/index.js (keš);
// ovde su ponuđač i admin, bez keša. Posle uključenja ili isključenja pozvati ocistiKes(['/promocije']).
import { zahtev } from './klijent'

// ---------- Ponuđač ----------

export const mojePromocije = () => zahtev('/ja/ponudjac/promocije')
export const ponudaPromocije = (slug) => zahtev(`/ja/ponudjac/promocije/ponuda/${slug}`)
// telo: { usluga: slug, tip: 'lista' | 'grad', dana: 7 | 30 }
export const zatraziPromociju = (telo) => zahtev('/ja/ponudjac/promocije', { metod: 'POST', telo })
export const otkaziPromociju = (id) => zahtev(`/ja/ponudjac/promocije/${id}/otkazi`, { metod: 'POST' })

// ---------- Admin ----------

// status: 'NA_CEKANJU' | 'AKTIVNA' | 'ISTEKLA' | 'ODBIJENA' | 'OTKAZANA' | '' (sve)
export const adminPromocije = (status) => zahtev(`/admin/promocije${status ? `?status=${status}` : ''}`)
export const ukljuciPromociju = (id) => zahtev(`/admin/promocije/${id}/ukljuci`, { metod: 'POST' })
export const odbijPromociju = (id, razlog) => zahtev(`/admin/promocije/${id}/odbij`, { metod: 'POST', telo: { razlog } })
export const iskljuciPromociju = (id) => zahtev(`/admin/promocije/${id}/iskljuci`, { metod: 'POST' })

export const NAZIV_STATUSA_PROMOCIJE = {
  NA_CEKANJU: 'Čeka uplatu',
  AKTIVNA: 'Aktivna',
  ISTEKLA: 'Istekla',
  ODBIJENA: 'Odbijena',
  OTKAZANA: 'Otkazana',
}

export const NAZIV_TIPA = {
  lista: 'U listi usluga',
  grad: 'Preporučeno u gradu',
}

export const OPIS_TIPA = {
  lista: 'Red „Promovisano“ na vrhu liste usluga, u vašoj kategoriji u gradu.',
  grad: 'Blok „Preporučeno“ na vrhu stranice usluga grada, iznad filtera.',
}
