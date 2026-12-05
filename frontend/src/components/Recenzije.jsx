import { useState } from 'react'
import Lightbox from './Lightbox'
import Ocena, { Zvezdice } from './Ocena'

const formatDatum = (d) =>
  new Date(d).toLocaleDateString('sr-Latn-RS', { month: 'long', year: 'numeric' })

export default function Recenzije({ recenzije, prosek }) {
  const [lightbox, setLightbox] = useState(null) // { slike, indeks }

  return (
    <section className="recenzije">
      <div className="recenzije-zaglavlje">
        <h2>Recenzije</h2>
        <Ocena prosek={prosek} broj={recenzije.length} velika />
      </div>

      {recenzije.length === 0 && <p className="tiho">Još nema recenzija.</p>}

      <div className="recenzije-lista">
        {recenzije.map((r, i) => (
          <article key={i} className="recenzija">
            <div className="recenzija-glava">
              <span className="recenzija-inicijal">{r.autor[0]}</span>
              <div>
                <strong>{r.autor}</strong>
                <div className="tiho mali">{r.zemlja} · {formatDatum(r.datum)}</div>
              </div>
              <Zvezdice ocena={r.ocena} />
            </div>
            <p>{r.tekst}</p>
            {r.slike.length > 0 && (
              <div className="recenzija-slike">
                {r.slike.map((s, j) => (
                  <button key={s.url} onClick={() => setLightbox({ slike: r.slike, indeks: j })}>
                    <img src={s.url} alt={`Fotografija posetioca ${r.autor}`} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {lightbox && (
        <Lightbox
          slike={lightbox.slike}
          indeks={lightbox.indeks}
          onPromena={(i) => setLightbox((l) => ({ ...l, indeks: i }))}
          onZatvori={() => setLightbox(null)}
        />
      )}
    </section>
  )
}
