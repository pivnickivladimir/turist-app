import { Link, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import KarticaUsluge from '../components/KarticaUsluge'
import Ocena from '../components/Ocena'
import { nadjiGrad } from '../data/gradovi'
import { nadjiPonudjaca, ocenaPonudjaca, uslugePonudjaca } from '../data/usluge'

export default function Ponudjac() {
  const { id } = useParams()
  const p = nadjiPonudjaca(id)

  if (!p) {
    return (
      <main className="sadrzaj stranica">
        <p className="tiho">Ponuđač nije pronađen.</p>
        <Link className="izvor" to="/">← Nazad na mapu</Link>
      </main>
    )
  }

  const grad = nadjiGrad(p.grad)
  const usluge = uslugePonudjaca(p.id)
  const ocena = ocenaPonudjaca(p.id)

  return (
    <main className="sadrzaj stranica uplivavanje" key={p.id}>
      <section className="profil">
        <Avatar ime={p.ime} boja={p.boja} velicina={96} />
        <div className="profil-info">
          <span className="nadnaslov">{p.uloga}</span>
          <h1>
            {p.ime} {p.verifikovan && <span className="verifikovan veliki" title="Verifikovan ponuđač">✓</span>}
          </h1>
          <div className="meta-red">
            <Ocena {...ocena} />
            <span>· 📍 {grad.naziv}</span>
            <span>· Član od {p.clanOd}.</span>
          </div>
          <p className="profil-opis">{p.opis}</p>
          <div className="jezici">
            {p.jezici.map((j) => <span key={j} className="jezik">{j}</span>)}
          </div>
        </div>
      </section>

      <h2 className="naslov-sekcije">Usluge ({usluge.length})</h2>
      <div className="mreza-usluga">
        {usluge.map((u, i) => (
          <KarticaUsluge key={u.id} usluga={u} style={{ animationDelay: `${i * 60}ms` }} />
        ))}
      </div>
    </main>
  )
}
