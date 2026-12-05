import { useMemo } from 'react'
import { POPULARNE } from './kursevi'
import { useValuta } from './ValutaContext'

let imena
try {
  imena = new Intl.DisplayNames(['sr-Latn'], { type: 'currency' })
} catch {
  imena = null
}
const ime = (kod) => {
  try {
    return imena?.of(kod) ?? kod
  } catch {
    return kod
  }
}

export default function BiracValute() {
  const { valuta, setValuta, dostupne } = useValuta()

  const [popularne, ostale] = useMemo(() => {
    const p = POPULARNE.filter((k) => dostupne.includes(k))
    const o = dostupne.filter((k) => !p.includes(k)).sort()
    return [p, o]
  }, [dostupne])

  return (
    <label className="birac-valute" title="Valuta za prikaz cena">
      <span className="birac-valute-oznaka">{valuta}</span>
      <select value={valuta} onChange={(e) => setValuta(e.target.value)} aria-label="Valuta">
        <optgroup label="Najčešće">
          {popularne.map((k) => (
            <option key={k} value={k}>{k} · {ime(k)}</option>
          ))}
        </optgroup>
        {ostale.length > 0 && (
          <optgroup label="Sve valute">
            {ostale.map((k) => (
              <option key={k} value={k}>{k} · {ime(k)}</option>
            ))}
          </optgroup>
        )}
      </select>
    </label>
  )
}
