import { useState } from 'react'
import Lightbox from './Lightbox'

export default function Galerija({ slike, naziv }) {
  const [otvorena, setOtvorena] = useState(null)
  const [glavna, ...ostale] = slike

  return (
    <>
      <div className={`galerija galerija-${Math.min(slike.length, 3)}`}>
        <button className="galerija-glavna" onClick={() => setOtvorena(0)}>
          <img src={glavna.url} alt={naziv} />
        </button>
        {ostale.slice(0, 2).map((s, i) => (
          <button key={s.url} className="galerija-mala" onClick={() => setOtvorena(i + 1)}>
            <img src={s.url} alt={`${naziv}, slika ${i + 2}`} loading="lazy" />
          </button>
        ))}
        <span className="galerija-broj">📷 {slike.length} {slike.length === 1 ? 'fotografija' : 'fotografije'}</span>
      </div>
      {otvorena !== null && (
        <Lightbox slike={slike} indeks={otvorena} onPromena={setOtvorena} onZatvori={() => setOtvorena(null)} />
      )}
    </>
  )
}
