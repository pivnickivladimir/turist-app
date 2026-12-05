import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useGradovi, useKategorije, useUsluge } from '../api'
import KarticaUsluge from '../components/KarticaUsluge'
import { Greska, StanjeStranice, Ucitavanje } from '../components/Stanje'
import { pocetnaCena } from '../utils/usluge'
import { useWikiOpis } from '../utils/useWikiOpis'

const SORTIRANJA = {
  preporuceno: (a, b) => b.ocena.prosek * Math.log2(b.ocena.broj + 1) - a.ocena.prosek * Math.log2(a.ocena.broj + 1),
  cena: (a, b) => pocetnaCena(a).iznos - pocetnaCena(b).iznos,
  ocena: (a, b) => b.ocena.prosek - a.ocena.prosek,
}

const brojPonuda = (n) =>
  `${n} ${[2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'ponude' : 'ponuda'} lokalnih vodiča i domaćina.`

export default function Usluge() {
  const { slug } = useParams()
  const gradovi = useGradovi()
  const kategorije = useKategorije().podaci ?? []
  const grad = gradovi.podaci?.find((g) => g.slug === slug)
  const wiki = useWikiOpis(grad?.wiki)
  const uslugeStanje = useUsluge(grad ? { grad: grad.slug } : null)
  const [kategorija, setKategorija] = useState('sve')
  const [sort, setSort] = useState('preporuceno')

  const sve = useMemo(() => uslugeStanje.podaci ?? [], [uslugeStanje.podaci])
  const prikazane = useMemo(
    () => sve.filter((u) => kategorija === 'sve' || u.kategorija === kategorija).sort(SORTIRANJA[sort]),
    [sve, kategorija, sort],
  )
  const prazno = uslugeStanje.status === 'ok' && sve.length === 0

  // Kad u gradu nema usluga, predlažemo gradove u kojima ih ima.
  const sveUsluge = useUsluge(prazno ? {} : null)
  const gradoviSaUslugama = (gradovi.podaci ?? []).filter((g) => sveUsluge.podaci?.some((u) => u.grad === g.slug))

  if (gradovi.status !== 'ok') return <StanjeStranice stanje={gradovi} />
  if (!grad) return <StanjeStranice stanje={{ status: 'greska', greska: { status: 404 } }} nijePronadjeno="Grad nije pronađen." />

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

        {uslugeStanje.status === 'ucitavanje' && <Ucitavanje />}
        {uslugeStanje.status === 'greska' && <Greska greska={uslugeStanje.greska} />}

        {sve.length > 0 && (
          <>
            <p className="tiho podnaslov">{brojPonuda(sve.length)}</p>
            <div className="filteri">
              <div className="tabovi" role="tablist">
                {[{ id: 'sve', naziv: 'Sve', ikona: '' }, ...kategorije].map((k) => {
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
                <KarticaUsluge key={u.slug} usluga={u} style={{ animationDelay: `${i * 60}ms` }} />
              ))}
            </div>
          </>
        )}

        {prazno && (
          <>
            <p className="tiho podnaslov">Lokalni vodiči i domaćini uskoro.</p>
            <div className="prazno uplivavanje">
              <h3>Još nema usluga u ovom gradu</h3>
              <p className="tiho">Pogledajte gradove u kojima već postoje ponude:</p>
              <div className="cipovi">
                {gradoviSaUslugama.map((g) => (
                  <Link key={g.slug} className="cip" to={`/usluge/${g.slug}`}>{g.naziv}</Link>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </>
  )
}
