import { useState } from 'react'
import { JEDINICA_CENE, cenaZa, maksimumLjudi } from '../utils/usluge'
import { useValuta } from '../valuta/ValutaContext'

export default function KutijaCene({ usluga }) {
  const { formatCena } = useValuta()
  const smestaj = usluga.kategorija === 'smestaj'
  const max = maksimumLjudi(usluga)
  const [ljudi, setLjudi] = useState(Math.min(2, max))
  const [poruka, setPoruka] = useState(false)
  const rez = cenaZa(usluga, ljudi)

  return (
    <aside className="kutija-cene">
      <div className="kutija-cene-naslov">
        <span className="tiho">{smestaj ? 'Broj gostiju' : 'Broj osoba'}</span>
        <div className="brojac">
          <button onClick={() => setLjudi((n) => Math.max(1, n - 1))} disabled={ljudi <= 1} aria-label="Manje">−</button>
          <span>{ljudi}</span>
          <button onClick={() => setLjudi((n) => Math.min(max, n + 1))} disabled={ljudi >= max} aria-label="Više">+</button>
        </div>
      </div>

      <ul className="stepeni">
        {usluga.cene.map((c) => (
          <li key={c.oznaka} className={rez?.stepen === c ? 'aktivan' : ''}>
            <span>{c.oznaka}</span>
            <span>
              <strong>{formatCena(c.iznos)}</strong> <small className="tiho">{JEDINICA_CENE[c.po]}</small>
            </span>
          </li>
        ))}
      </ul>

      {rez && (
        <div className="ukupno">
          <span>{smestaj ? 'Ukupno za jednu noć' : 'Ukupno'}</span>
          <strong>{formatCena(rez.ukupno)}</strong>
        </div>
      )}

      <button className="dugme dugme-puno" onClick={() => setPoruka(true)}>Kontaktiraj ponuđača</button>
      {poruka && (
        <p className="kutija-cene-poruka uplivavanje">
          Kontaktiranje i rezervacije stižu uskoro. Za sada je ovo prototip.
        </p>
      )}
      <p className="kutija-cene-napomena tiho">Cene su informativne i preračunate po dnevnom kursu.</p>
    </aside>
  )
}
