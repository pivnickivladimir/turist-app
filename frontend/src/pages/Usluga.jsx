import { Link, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import Galerija from '../components/Galerija'
import KutijaCene from '../components/KutijaCene'
import Ocena from '../components/Ocena'
import Recenzije from '../components/Recenzije'
import { nadjiGrad } from '../data/gradovi'
import { formatTrajanje, nadjiKategoriju, nadjiPonudjaca, nadjiUslugu, ocenaPonudjaca, ocenaUsluge } from '../data/usluge'

export default function Usluga() {
  const { id } = useParams()
  const usluga = nadjiUslugu(id)

  if (!usluga) {
    return (
      <main className="sadrzaj stranica">
        <p className="tiho">Usluga nije pronađena.</p>
        <Link className="izvor" to="/">← Nazad na mapu</Link>
      </main>
    )
  }

  const grad = nadjiGrad(usluga.grad)
  const kategorija = nadjiKategoriju(usluga.kategorija)
  const ponudjac = nadjiPonudjaca(usluga.ponudjac)
  const ocena = ocenaUsluge(usluga)
  const ocenaP = ocenaPonudjaca(ponudjac.id)

  return (
    <main className="sadrzaj stranica stranica-usluge uplivavanje" key={usluga.id}>
      <nav className="mrvice" aria-label="Putanja">
        <Link to={`/grad/${grad.slug}`}>{grad.naziv}</Link>
        <span>/</span>
        <Link to={`/usluge/${grad.slug}`}>Usluge</Link>
        <span>/</span>
        <span className="tiho">{kategorija.naziv}</span>
      </nav>

      <h1 className="naslov-usluge">{usluga.naziv}</h1>
      <div className="meta-red">
        <Ocena {...ocena} />
        <span>· {kategorija.ikona} {kategorija.jednina}</span>
        <span>· ⏱ {formatTrajanje(usluga.trajanje)}</span>
        <span>· 📍 {grad.naziv}</span>
      </div>

      <Galerija slike={usluga.slike} naziv={usluga.naziv} />

      <div className="usluga-raspored">
        <div className="usluga-glavno">
          <Link to={`/ponudjac/${ponudjac.id}`} className="ponudjac-traka">
            <Avatar ime={ponudjac.ime} boja={ponudjac.boja} velicina={52} />
            <div>
              <strong>{ponudjac.ime}</strong> {ponudjac.verifikovan && <span className="verifikovan" title="Verifikovan ponuđač">✓</span>}
              <div className="tiho mali">{ponudjac.uloga} · govori: {ponudjac.jezici.join(', ')}</div>
            </div>
            <span className="ponudjac-traka-ocena"><Ocena {...ocenaP} /></span>
          </Link>

          <section className="blok">
            <h2>O usluzi</h2>
            {usluga.opis.map((p, i) => <p key={i}>{p}</p>)}
          </section>

          {usluga.ukljuceno?.length > 0 && (
            <section className="blok">
              <h2>Uključeno u cenu</h2>
              <ul className="ukljuceno">
                {usluga.ukljuceno.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </section>
          )}

          <Recenzije recenzije={usluga.recenzije} prosek={ocena.prosek} />
        </div>

        <KutijaCene usluga={usluga} />
      </div>
    </main>
  )
}
