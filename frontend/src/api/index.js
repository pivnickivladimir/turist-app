// Funkcije i hookovi za podatke sa backenda. Stranice i komponente podatke uzimaju samo odavde.
// Oblik svakog odgovora je opisan u docs/API.md.
import { useEffect, useState } from 'react'
import { izKesa, preuzmi } from './klijent'

export { ApiGreska } from './klijent'

// ---------- Putanje ----------

const upit = (parametri) => {
  const p = new URLSearchParams(Object.entries(parametri).filter(([, v]) => v))
  return p.size ? `?${p}` : ''
}

const PUTANJE = {
  gradovi: () => '/gradovi',
  kategorije: () => '/kategorije',
  usluge: (filter = {}) => `/usluge${upit(filter)}`,
  usluga: (slug) => `/usluge/${encodeURIComponent(slug)}`,
  ponudjac: (slug) => `/ponudjaci/${encodeURIComponent(slug)}`,
  ugovor: () => '/ugovor-ponudjaca',
  promovisane: (grad) => `/promocije${upit({ grad })}`,
}

// ---------- Async funkcije (za kod van komponenti) ----------

export const getGradovi = () => preuzmi(PUTANJE.gradovi())
export const getKategorije = () => preuzmi(PUTANJE.kategorije())
export const getUsluge = (filter) => preuzmi(PUTANJE.usluge(filter))
export const getUsluga = (slug) => preuzmi(PUTANJE.usluga(slug))
export const getPonudjac = (slug) => preuzmi(PUTANJE.ponudjac(slug))

// ---------- Hookovi ----------
// Vraćaju { status: 'ucitavanje' | 'ok' | 'greska' | 'idle', podaci, greska }.

function useApi(putanja) {
  const [stanje, setStanje] = useState({ putanja: null })

  useEffect(() => {
    if (!putanja || izKesa(putanja) !== undefined) return
    let aktivan = true
    preuzmi(putanja).then(
      (podaci) => aktivan && setStanje({ putanja, status: 'ok', podaci }),
      (greska) => aktivan && setStanje({ putanja, status: 'greska', greska }),
    )
    return () => {
      aktivan = false
    }
  }, [putanja])

  if (!putanja) return { status: 'idle' }
  const kesirano = izKesa(putanja)
  if (kesirano !== undefined) return { status: 'ok', podaci: kesirano }
  if (stanje.putanja !== putanja) return { status: 'ucitavanje' }
  return stanje
}

export const useGradovi = () => useApi(PUTANJE.gradovi())
export const useKategorije = () => useApi(PUTANJE.kategorije())
// filter: { grad, kategorija, ponudjac } (slugovi). null = ne učitavaj ništa.
export const useUsluge = (filter = {}) => useApi(filter === null ? null : PUTANJE.usluge(filter))
export const useUsluga = (slug) => useApi(slug ? PUTANJE.usluga(slug) : null)
export const usePonudjac = (slug) => useApi(slug ? PUTANJE.ponudjac(slug) : null)
// Ugovor koji davalac usluga prihvata uz zahtev: { verzija, naslov, pasusi }.
export const useUgovor = () => useApi(PUTANJE.ugovor())
// Promovisane usluge grada: { preporuceno, lista } (UslugaKratko[], nasumičan redosled; keš traje do osvežavanja).
export const usePromovisane = (grad) => useApi(grad ? PUTANJE.promovisane(grad) : null)

// Pretraga po slug-u u već učitanoj listi (gradovi i kategorije se učitaju jednom, pa ne treba novi zahtev).
export function useGrad(slug) {
  const gradovi = useGradovi()
  return gradovi.podaci?.find((g) => g.slug === slug)
}

export function useKategorija(id) {
  const kategorije = useKategorije()
  return kategorije.podaci?.find((k) => k.id === id)
}

// Slug grada -> naziv (za prikaz).
export function useNazivGrada() {
  const gradovi = useGradovi()
  return (slug) => gradovi.podaci?.find((g) => g.slug === slug)?.naziv ?? slug
}

// id kategorije -> objekat kategorije (za prikaz).
export function useKategorijePoId() {
  const kategorije = useKategorije()
  return (id) => kategorije.podaci?.find((k) => k.id === id)
}
