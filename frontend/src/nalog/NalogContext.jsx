// Ko je prijavljen. Uloge su skup (korisnik.uloge): svako je TURISTA, PONUDJAC posle odobrenog zahteva, i ADMIN.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as auth from '../api/auth'
import { procitajToken, sacuvajToken } from '../api/token'

const NalogContext = createContext(null)

export function NalogProvider({ children }) {
  const [korisnik, setKorisnik] = useState(null)
  // 'provera' dok proveravamo sačuvani token, posle 'gost' ili 'prijavljen'
  const [status, setStatus] = useState(() => (procitajToken() ? 'provera' : 'gost'))

  // Pri otvaranju sajta: ako postoji sačuvan token, pitamo backend da li još važi.
  useEffect(() => {
    if (!procitajToken()) return
    let aktivan = true
    auth
      .ja()
      .then((k) => {
        if (!aktivan) return
        setKorisnik(k)
        setStatus('prijavljen')
      })
      .catch((g) => {
        if (!aktivan) return
        // Samo nevažeći token briše prijavu; ako server ne radi, token čuvamo za sledeći put.
        if (g.status === 401) sacuvajToken(null)
        setStatus('gost')
      })
    return () => {
      aktivan = false
    }
  }, [])

  const zapamti = useCallback(({ token, korisnik: k }) => {
    sacuvajToken(token)
    setKorisnik(k)
    setStatus('prijavljen')
    return k
  }, [])

  const prijavi = useCallback((podaci) => auth.prijava(podaci).then(zapamti), [zapamti])
  const registruj = useCallback((podaci) => auth.registracija(podaci).then(zapamti), [zapamti])
  const odjavi = useCallback(() => {
    sacuvajToken(null)
    setKorisnik(null)
    setStatus('gost')
  }, [])

  // Ponovo učitava korisnika (npr. posle slanja zahteva ponuđača, da meni pokaže novi status).
  const osvezi = useCallback(() => auth.ja().then(setKorisnik), [])
  // Izmena profila: backend vraća ažuriranog korisnika.
  const izmeniProfil = useCallback((podaci) => auth.izmeniProfil(podaci).then((k) => {
    setKorisnik(k)
    return k
  }), [])

  const vrednost = useMemo(() => {
    const uloge = korisnik?.uloge ?? []
    return {
      korisnik,
      status,
      jePonudjac: uloge.includes('PONUDJAC'),
      jeAdmin: uloge.includes('ADMIN'),
      prijavi,
      registruj,
      odjavi,
      osvezi,
      izmeniProfil,
    }
  }, [korisnik, status, prijavi, registruj, odjavi, osvezi, izmeniProfil])
  return <NalogContext.Provider value={vrednost}>{children}</NalogContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useNalog = () => useContext(NalogContext)
