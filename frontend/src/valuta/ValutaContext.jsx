import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { REZERVNI_KURSEVI, ucitajKurseve } from './kursevi'

const ValutaContext = createContext(null)

const pocetnaValuta = () => {
  try {
    return localStorage.getItem('valuta') || 'EUR'
  } catch {
    return 'EUR'
  }
}

export function ValutaProvider({ children }) {
  const [valuta, setValutaState] = useState(pocetnaValuta)
  const [kursevi, setKursevi] = useState(REZERVNI_KURSEVI)
  const [uzivo, setUzivo] = useState(false)

  useEffect(() => {
    ucitajKurseve()
      .then((k) => {
        setKursevi(k)
        setUzivo(true)
      })
      .catch(() => {})
  }, [])

  const setValuta = useCallback((v) => {
    setValutaState(v)
    try {
      localStorage.setItem('valuta', v)
    } catch {
      /* privatni režim */
    }
  }, [])

  // Pretvara iznos iz dinara u izabranu valutu i formatira ga ("€ 29", "3.500 RSD"...).
  const formatCena = useCallback(
    (iznosRsd) => {
      const v = kursevi[valuta] ? valuta : 'RSD'
      const iznos = iznosRsd * kursevi[v]
      const decimale = v === 'RSD' || iznos >= 100 ? 0 : iznos >= 10 ? 0 : 2
      try {
        return new Intl.NumberFormat('sr-Latn-RS', {
          style: 'currency',
          currency: v,
          maximumFractionDigits: decimale,
          minimumFractionDigits: 0,
        }).format(iznos)
      } catch {
        return `${Math.round(iznos)} ${v}`
      }
    },
    [kursevi, valuta],
  )

  const vrednost = useMemo(
    () => ({ valuta, setValuta, kursevi, uzivo, formatCena, dostupne: Object.keys(kursevi) }),
    [valuta, setValuta, kursevi, uzivo, formatCena],
  )

  return <ValutaContext.Provider value={vrednost}>{children}</ValutaContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useValuta = () => useContext(ValutaContext)
