// Jedino mesto koje razgovara sa backendom. Ugovor (putanje i oblik JSON-a): docs/API.md u korenu repoa.
//
// U razvoju Vite prosleđuje /api na http://localhost:8080 (vite.config.js).
// Za produkciju se adresa backenda može zadati kroz VITE_API_URL (npr. https://api.primer.rs/api).
import { procitajToken } from './token'

const OSNOVA = import.meta.env.VITE_API_URL ?? '/api'

export class ApiGreska extends Error {
  // polja: poruke validacije po nazivu polja (ApiError.fieldErrors sa backenda)
  constructor(status, poruka, polja = {}) {
    super(poruka)
    this.status = status
    this.polja = polja
  }
}

// Osnovni zahtev: dodaje JWT token (ako postoji) i pretvara greške u ApiGreska.
// telo: objekat (šalje se kao JSON) ili FormData (otpremanje fajlova; Content-Type postavlja pretraživač).
// kao: 'json' (podrazumevano) ili 'blob' (fajl, npr. dokument za admina).
export async function zahtev(putanja, { metod = 'GET', telo, kao = 'json' } = {}) {
  const forma = telo instanceof FormData
  const zaglavlja = { Accept: kao === 'blob' ? '*/*' : 'application/json' }
  if (telo !== undefined && !forma) zaglavlja['Content-Type'] = 'application/json'
  const token = procitajToken()
  if (token) zaglavlja.Authorization = `Bearer ${token}`

  let r
  try {
    r = await fetch(OSNOVA + putanja, {
      method: metod,
      headers: zaglavlja,
      body: telo === undefined || forma ? telo : JSON.stringify(telo),
    })
  } catch {
    throw new ApiGreska(0, 'Server nije dostupan. Proverite internet vezu ili pokušajte ponovo kasnije.')
  }

  if (!r.ok) {
    // Vite proxy vraća 500/502/504 kad backend nije pokrenut.
    if (r.status >= 500) throw new ApiGreska(r.status, 'Server trenutno ne odgovara. Pokušajte ponovo kasnije.')
    const greska = await r.json().catch(() => null)
    throw new ApiGreska(r.status, greska?.message ?? `Greška ${r.status}`, greska?.fieldErrors ?? {})
  }
  if (r.status === 204) return null
  return kao === 'blob' ? r.blob() : r.json()
}

// Keš u memoriji za javne GET zahteve: podaci se ne menjaju dok korisnik razgleda,
// pa povratak na stranicu bude trenutan.
const podaci = new Map()
const uToku = new Map()

export const izKesa = (putanja) => podaci.get(putanja)

// Posle izmene (npr. nova usluga) keš treba isprazniti da bi se videli novi podaci.
// prefiksi: brišu se samo putanje koje tako počinju (npr. ['/ponudjaci', '/usluge']); bez njih ceo keš.
// Brisati samo ono što se promenilo: komponente koje su već prikazane ne učitavaju ponovo obrisane podatke.
export function ocistiKes(prefiksi) {
  if (!prefiksi) return podaci.clear()
  for (const putanja of [...podaci.keys()]) {
    if (prefiksi.some((p) => putanja.startsWith(p))) podaci.delete(putanja)
  }
}

export function preuzmi(putanja) {
  if (podaci.has(putanja)) return Promise.resolve(podaci.get(putanja))
  if (uToku.has(putanja)) return uToku.get(putanja)

  const obecanje = zahtev(putanja)
    .then((d) => {
      podaci.set(putanja, d)
      return d
    })
    .finally(() => uToku.delete(putanja))

  uToku.set(putanja, obecanje)
  return obecanje
}
