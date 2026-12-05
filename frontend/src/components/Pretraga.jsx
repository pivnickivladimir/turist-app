import { useState } from 'react'
import { gradovi } from '../data/gradovi'
import { normalizuj } from '../utils/pretraga'

export default function Pretraga({ onIzbor }) {
  const [upit, setUpit] = useState('')
  const [otvoreno, setOtvoreno] = useState(false)

  const pogoci = upit.trim()
    ? gradovi.filter((g) => normalizuj(g.naziv).includes(normalizuj(upit.trim()))).slice(0, 6)
    : []

  const izaberi = (g) => {
    setUpit('')
    setOtvoreno(false)
    onIzbor(g)
  }

  return (
    <div className="pretraga">
      <input
        type="search"
        placeholder="Potražite grad…"
        value={upit}
        onChange={(e) => {
          setUpit(e.target.value)
          setOtvoreno(true)
        }}
        onFocus={() => setOtvoreno(true)}
        onBlur={() => setTimeout(() => setOtvoreno(false), 150)}
        onKeyDown={(e) => e.key === 'Enter' && pogoci[0] && izaberi(pogoci[0])}
        aria-label="Pretraga gradova"
      />
      {otvoreno && pogoci.length > 0 && (
        <ul className="pretraga-lista">
          {pogoci.map((g) => (
            <li key={g.slug}>
              <button onMouseDown={(e) => e.preventDefault()} onClick={() => izaberi(g)}>
                {g.naziv}
              </button>
            </li>
          ))}
        </ul>
      )}
      {otvoreno && upit.trim() && pogoci.length === 0 && <p className="pretraga-prazno">Nema rezultata.</p>}
    </div>
  )
}
