// Ko je prijavljen. Svako je turista; ponuđač je korisnik koji ima profil ponuđača (korisnik.ponudjac = slug).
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

  const vrednost = useMemo(
    () => ({ korisnik, status, jePonudjac: Boolean(korisnik?.ponudjac), prijavi, registruj, odjavi }),
    [korisnik, status, prijavi, registruj, odjavi],
  )
  return <NalogContext.Provider value={vrednost}>{children}</NalogContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useNalog = () => useContext(NalogContext)
