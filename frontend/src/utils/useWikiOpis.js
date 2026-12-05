import { useEffect, useState } from 'react'
import { uLatinicu } from './latinica'

// Već učitani opisi, da povratak na isti grad bude trenutan.
const kes = new Map()

// Učitava kratak opis članka sa srpske Wikipedije (REST API, bez ključa).
export function useWikiOpis(naslov) {
  const [rezultat, setRezultat] = useState(null)

  useEffect(() => {
    if (!naslov || kes.has(naslov)) return
    const ctrl = new AbortController()
    const url = `https://sr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(naslov.replaceAll(' ', '_'))}`

    fetch(url, { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((d) => {
        const podaci = {
          naslov,
          status: 'ok',
          opis: uLatinicu(d.extract),
          slika: d.originalimage?.source ?? d.thumbnail?.source,
          link: d.content_urls?.desktop?.page,
        }
        kes.set(naslov, podaci)
        setRezultat(podaci)
      })
      .catch((e) => {
        if (e.name !== 'AbortError') setRezultat({ naslov, status: 'greska' })
      })

    return () => ctrl.abort()
  }, [naslov])

  if (!naslov) return { status: 'idle' }
  if (kes.has(naslov)) return kes.get(naslov)
  if (rezultat?.naslov !== naslov) return { status: 'ucitavanje' }
  return rezultat
}
