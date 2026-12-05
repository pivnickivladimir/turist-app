import { useCallback, useEffect, useState } from 'react'

// Učitava podatke funkcijom `ucitaj` (mora biti stabilna, npr. useCallback) i vraća
// { status: 'ucitavanje' | 'ok' | 'greska', podaci, greska, osvezi }. Za podatke koji se ne keširaju.
export function useUcitavanje(ucitaj) {
  const [stanje, setStanje] = useState({ status: 'ucitavanje' })
  const [krug, setKrug] = useState(0)
  useEffect(() => {
    let aktivan = true
    ucitaj()
      .then((podaci) => aktivan && setStanje({ status: 'ok', podaci }))
      .catch((greska) => aktivan && setStanje({ status: 'greska', greska }))
    return () => {
      aktivan = false
    }
  }, [ucitaj, krug])
  const osvezi = useCallback(() => setKrug((k) => k + 1), [])
  return { ...stanje, osvezi }
}
