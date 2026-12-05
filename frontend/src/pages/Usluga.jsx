import { Link, useParams } from 'react-router-dom'
import { useGrad, useKategorija, useUsluga } from '../api'
import Avatar from '../components/Avatar'
import Galerija from '../components/Galerija'
import KutijaCene from '../components/KutijaCene'
import Ocena from '../components/Ocena'
import Recenzije from '../components/Recenzije'
import SrceOmiljeno from '../components/SrceOmiljeno'
import { StanjeStranice } from '../components/Stanje'
import { formatTrajanje } from '../utils/usluge'

export default function Usluga() {
  const { slug } = useParams()
  const stanje = useUsluga(slug)
  const usluga = stanje.podaci
  const grad = useGrad(usluga?.grad)
  const kategorija = useKategorija(usluga?.kategorija)

  if (stanje.status !== 'ok') return <StanjeStranice stanje={stanje} nijePronadjeno="Usluga nije pronađena." />

  // usluga: pun oblik iz GET /api/usluge/{slug}; ponuđač je ceo objekat sa ocenom.
  const ponudjac = usluga.ponudjac

  return (
    <main className="sadrzaj stranica stranica-usluge uplivavanje" key={usluga.slug}>
      <nav className="mrvice" aria-label="Putanja">
        <Link to={`/grad/${usluga.grad}`}>{grad?.naziv ?? '…'}</Link>
        <span>/</span>
        <Link to={`/usluge/${usluga.grad}`}>Usluge</Link>
        <span>/</span>
        <span className="tiho">{kategorija?.naziv}</span>
      </nav>

      <div className="naslov-usluge-red">
        <h1 className="naslov-usluge">{usluga.naziv}</h1>
        <SrceOmiljeno slug={usluga.slug} naziv={usluga.naziv} varijanta="detalj" />
      </div>
      <div className="meta-red">
        <Ocena {...usluga.ocena} />
        {kategorija && <span>· {kategorija.ikona} {kategorija.jednina}</span>}
        <span>· ⏱ {formatTrajanje(usluga.trajanje)}</span>
        {grad && <span>· 📍 {grad.naziv}</span>}
      </div>

      <Galerija slike={usluga.slike} naziv={usluga.naziv} kategorija={kategorija} />

      <div className="usluga-raspored">
        <div className="usluga-glavno">
          <Link to={`/ponudjac/${ponudjac.slug}`} className="ponudjac-traka">
            <Avatar ime={ponudjac.ime} boja={ponudjac.boja} velicina={52} />
            <div>
              <strong>{ponudjac.ime}</strong> {ponudjac.verifikovan && <span className="verifikovan" title="Verifikovan ponuđač">✓</span>}
              <div className="tiho mali">{ponudjac.uloga} · govori: {ponudjac.jezici.join(', ')}</div>
            </div>
            <span className="ponudjac-traka-ocena"><Ocena {...ponudjac.ocena} /></span>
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

          <Recenzije recenzije={usluga.recenzije} prosek={usluga.ocena.prosek} />
        </div>

        <KutijaCene usluga={usluga} />
      </div>
    </main>
  )
}
