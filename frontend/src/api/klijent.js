// Jedino mesto koje razgovara sa backendom. Ugovor (putanje i oblik JSON-a): docs/API.md u korenu repoa.
//
// U razvoju Vite prosleđuje /api na http://localhost:8080 (vite.config.js).
// Za produkciju se adresa backenda može zadati kroz VITE_API_URL (npr. https://api.primer.rs/api).
const OSNOVA = import.meta.env.VITE_API_URL ?? '/api'

export class ApiGreska extends Error {
  constructor(status, poruka) {
    super(poruka)
    this.status = status
  }
}

// Keš u memoriji: podaci se ne menjaju dok korisnik razgleda, pa povratak na stranicu bude trenutan.
const podaci = new Map()
const uToku = new Map()

export const izKesa = (putanja) => podaci.get(putanja)

export function preuzmi(putanja) {
  if (podaci.has(putanja)) return Promise.resolve(podaci.get(putanja))
  if (uToku.has(putanja)) return uToku.get(putanja)

  const zahtev = fetch(OSNOVA + putanja, { headers: { Accept: 'application/json' } })
    .catch(() => {
      throw new ApiGreska(0, 'Server nije dostupan. Proverite internet vezu ili pokušajte ponovo kasnije.')
    })
    .then(async (r) => {
      if (!r.ok) {
        // Vite proxy vraća 500/502/504 kad backend nije pokrenut.
        if (r.status >= 500) throw new ApiGreska(r.status, 'Server trenutno ne odgovara. Pokušajte ponovo kasnije.')
        const telo = await r.json().catch(() => null)
        throw new ApiGreska(r.status, telo?.message ?? `Greška ${r.status}`)
      }
      return r.json()
    })
    .then((d) => {
      podaci.set(putanja, d)
      return d
    })
    .finally(() => uToku.delete(putanja))

  uToku.set(putanja, zahtev)
  return zahtev
}
