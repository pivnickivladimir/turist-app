import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import KarticaUsluge from '../components/KarticaUsluge'
import { gradovi, nadjiGrad } from '../data/gradovi'
import { KATEGORIJE, USLUGE, ocenaUsluge, pocetnaCena, uslugeZaGrad } from '../data/usluge'
import { useWikiOpis } from '../utils/useWikiOpis'

const SORTIRANJA = {
  preporuceno: (a, b) => {
    const oa = ocenaUsluge(a), ob = ocenaUsluge(b)
    return ob.prosek * Math.log2(ob.broj + 1) - oa.prosek * Math.log2(oa.broj + 1)
  },
  cena: (a, b) => pocetnaCena(a).iznos - pocetnaCena(b).iznos,
  ocena: (a, b) => ocenaUsluge(b).prosek - ocenaUsluge(a).prosek,
}

const gradoviSaUslugama = gradovi.filter((g) => USLUGE.some((u) => u.grad === g.slug))

export default function Usluge() {
  const { slug } = useParams()
  const grad = nadjiGrad(slug)
  const wiki = useWikiOpis(grad?.wiki)
  const [kategorija, setKategorija] = useState('sve')
  const [sort, setSort] = useState('preporuceno')

  const sve = useMemo(() => (grad ? uslugeZaGrad(grad.slug) : []), [grad])
  const prikazane = useMemo(
    () => sve.filter((u) => kategorija === 'sve' || u.kategorija === kategorija).sort(SORTIRANJA[sort]),
    [sve, kategorija, sort],
  )

  if (!grad) {
    return (
      <main className="sadrzaj stranica">
        <p className="tiho">Grad nije pronađen.</p>
        <Link className="izvor" to="/">← Nazad na mapu</Link>
      </main>
    )
  }

  return (
    <>
      <header className="hero-grada">
        <div
          className={`hero-grada-slika${wiki.status === 'ok' && wiki.slika ? ' ucitana' : ''}`}
          style={wiki.slika ? { backgroundImage: `url("${wiki.slika}")` } : undefined}
        />
        <div className="hero-grada-fade" aria-hidden="true" />
      </header>

      <main className="sadrzaj sadrzaj-preko-heroja">
        <Link className="nazad" to={`/grad/${grad.slug}`}>← {grad.naziv} na mapi</Link>
        <span className="nadnaslov">Usluge</span>
        <h1 className="naslov-stranice">Šta raditi u gradu {grad.naziv}</h1>
        <p className="tiho podnaslov">
          {sve.length > 0
            ? `${sve.length} ${[2, 3, 4].includes(sve.length % 10) && ![12, 13, 14].includes(sve.length % 100) ? 'ponude' : 'ponuda'} lokalnih vodiča i domaćina.`
            : 'Lokalni vodiči i domaćini uskoro.'}
        </p>

        {sve.length > 0 ? (
          <>
            <div className="filteri">
              <div className="tabovi" role="tablist">
                {[{ id: 'sve', naziv: 'Sve', ikona: '' }, ...KATEGORIJE].map((k) => {
                  const broj = k.id === 'sve' ? sve.length : sve.filter((u) => u.kategorija === k.id).length
                  return (
                    <button
                      key={k.id}
                      role="tab"
                      aria-selected={kategorija === k.id}
                      className={`tab${kategorija === k.id ? ' aktivan' : ''}`}
                      onClick={() => setKategorija(k.id)}
                      disabled={broj === 0}
                    >
                      {k.ikona && <span aria-hidden="true">{k.ikona}</span>} {k.naziv} <span className="tab-broj">{broj}</span>
                    </button>
                  )
                })}
              </div>
              <label className="sortiranje">
                <span className="tiho">Sortiraj:</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="preporuceno">Preporučeno</option>
                  <option value="ocena">Najbolje ocenjeno</option>
                  <option value="cena">Najniža cena</option>
                </select>
              </label>
            </div>

            <div className="mreza-usluga" key={kategorija + sort}>
              {prikazane.map((u, i) => (
                <KarticaUsluge key={u.id} usluga={u} style={{ animationDelay: `${i * 60}ms` }} />
              ))}
            </div>
          </>
        ) : (
          <div className="prazno uplivavanje">
            <h3>Još nema usluga u ovom gradu</h3>
            <p className="tiho">Pogledajte gradove u kojima već postoje ponude:</p>
            <div className="cipovi">
              {gradoviSaUslugama.map((g) => (
                <Link key={g.slug} className="cip" to={`/usluge/${g.slug}`}>{g.naziv}</Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </>
  )
}
