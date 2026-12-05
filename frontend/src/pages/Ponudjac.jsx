import { useParams } from 'react-router-dom'
import { useGrad, usePonudjac, useUsluge } from '../api'
import Avatar from '../components/Avatar'
import KarticaUsluge from '../components/KarticaUsluge'
import Ocena from '../components/Ocena'
import { Greska, StanjeStranice, Ucitavanje } from '../components/Stanje'

export default function Ponudjac() {
  const { slug } = useParams()
  const stanje = usePonudjac(slug)
  const uslugeStanje = useUsluge({ ponudjac: slug })
  const p = stanje.podaci
  const grad = useGrad(p?.grad)

  if (stanje.status !== 'ok') return <StanjeStranice stanje={stanje} nijePronadjeno="Ponuđač nije pronađen." />

  const usluge = uslugeStanje.podaci ?? []

  return (
    <main className="sadrzaj stranica uplivavanje" key={p.slug}>
      <section className="profil">
        <Avatar ime={p.ime} boja={p.boja} velicina={96} />
        <div className="profil-info">
          <span className="nadnaslov">{p.uloga}</span>
          <h1>
            {p.ime} {p.verifikovan && <span className="verifikovan veliki" title="Verifikovan ponuđač">✓</span>}
          </h1>
          <div className="meta-red">
            <Ocena {...p.ocena} />
            {grad && <span>· 📍 {grad.naziv}</span>}
            <span>· Član od {p.clanOd}.</span>
          </div>
          <p className="profil-opis">{p.opis}</p>
          <div className="jezici">
            {p.jezici.map((j) => <span key={j} className="jezik">{j}</span>)}
          </div>
        </div>
      </section>

      <h2 className="naslov-sekcije">Usluge{uslugeStanje.status === 'ok' && ` (${usluge.length})`}</h2>
      {uslugeStanje.status === 'ucitavanje' && <Ucitavanje />}
      {uslugeStanje.status === 'greska' && <Greska greska={uslugeStanje.greska} />}
      <div className="mreza-usluga">
        {usluge.map((u, i) => (
          <KarticaUsluge key={u.slug} usluga={u} style={{ animationDelay: `${i * 60}ms` }} />
        ))}
      </div>
    </main>
  )
}
