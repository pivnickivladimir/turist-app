// Koje usluge prijavljeni korisnik prati (srca na karticama). Lista se učita jednom posle prijave,
// a srce se menja odmah (optimistično) i vraća nazad ako server odbije.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as api from '../api/omiljene'
import { useNalog } from './NalogContext'

const OmiljeneContext = createContext(null)

export function OmiljeneProvider({ children }) {
  const { korisnik } = useNalog()
  const korisnikId = korisnik?.id
  // Slugovi omiljenih usluga; null dok se ne učitaju (ili za gosta).
  const [slugovi, setSlugovi] = useState(null)
  // Za koji nalog su učitani: kad se korisnik promeni, stari slugovi ne važe (bez setState u efektu).
  const [zaKorisnika, setZaKorisnika] = useState(null)

  useEffect(() => {
    if (!korisnikId) return
    let aktivan = true
    api
      .omiljene()
      .then((lista) => {
        if (!aktivan) return
        setSlugovi(new Set(lista.map((u) => u.slug)))
        setZaKorisnika(korisnikId)
      })
      .catch(() => {}) // srca ostaju prazna; stranica Omiljene sama prikazuje grešku
    return () => {
      aktivan = false
    }
  }, [korisnikId])

  const vazeci = korisnikId && zaKorisnika === korisnikId ? slugovi : null

  const prebaci = useCallback(
    async (slug) => {
      const bila = vazeci?.has(slug) ?? false
      const promeni = (dodaj) =>
        setSlugovi((s) => {
          const novi = new Set(s ?? [])
          if (dodaj) novi.add(slug)
          else novi.delete(slug)
          return novi
        })
      promeni(!bila)
      try {
        await (bila ? api.ukloniOmiljenu(slug) : api.dodajOmiljenu(slug))
      } catch (g) {
        promeni(bila)
        throw g
      }
    },
    [vazeci],
  )

  const vrednost = useMemo(
    () => ({ jeOmiljena: (slug) => vazeci?.has(slug) ?? false, prebaci, ucitane: vazeci !== null }),
    [vazeci, prebaci],
  )
  return <OmiljeneContext.Provider value={vrednost}>{children}</OmiljeneContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useOmiljene = () => useContext(OmiljeneContext)
