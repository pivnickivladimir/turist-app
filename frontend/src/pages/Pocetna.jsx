import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGradovi } from '../api'
import MapaSrbije from '../components/MapaSrbije'
import OpisGrada from '../components/OpisGrada'
import Pretraga from '../components/Pretraga'
import { Greska, Ucitavanje } from '../components/Stanje'
import SveUsluge from '../components/SveUsluge'
import { useWikiOpis } from '../utils/useWikiOpis'

export default function Pocetna() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const gradoviStanje = useGradovi()
  const gradovi = gradoviStanje.podaci ?? []
  const izabran = slug ? gradovi.find((g) => g.slug === slug) : null
  const wiki = useWikiOpis(izabran?.wiki)
  const idiNa = (g) => navigate(`/grad/${g.slug}`)

  return (
    <>
      <div className={`scena${izabran ? ' ima-izbor' : ''}`}>
        <MapaSrbije gradovi={gradovi} izabran={izabran} onIzbor={idiNa} />
        <div className="scena-fade" aria-hidden="true" />

        <div className="panel">
          {izabran ? (
            <div className="panel-kartica uplivavanje" key={izabran.slug}>
              {wiki.status === 'ok' && wiki.slika && (
                <div className="panel-slika" style={{ backgroundImage: `url("${wiki.slika}")` }} />
              )}
              <span className="nadnaslov">Srbija</span>
              <h1>{izabran.naziv}</h1>
              <p className="tiho">Lokalni vodiči i domaćini koji vas čekaju u ovom gradu.</p>
              <div className="akcije">
                <Link className="dugme" to={`/usluge/${izabran.slug}`}>
                  Pogledaj usluge
                </Link>
                <Link className="dugme dugme-sporedno" to="/">
                  ← Cela Srbija
                </Link>
              </div>
            </div>
          ) : (
            <div className="panel-kartica uplivavanje" key="uvod">
              <span className="nadnaslov">Srbija{gradovi.length > 0 && ` · ${gradovi.length} gradova`}</span>
              <h1>Otkrijte Srbiju sa lokalnim vodičima i domaćinima</h1>
              <p className="tiho">Izaberite grad na mapi ili ga potražite.</p>
              {gradoviStanje.status === 'greska' ? (
                <Greska greska={gradoviStanje.greska} />
              ) : (
                <Pretraga gradovi={gradovi} onIzbor={idiNa} />
              )}
            </div>
          )}
        </div>
      </div>

      <main className="sadrzaj">
        {slug && !izabran && gradoviStanje.status === 'ok' && <p className="tiho">Grad nije pronađen.</p>}
        {izabran ? (
          <OpisGrada key={izabran.slug} grad={izabran} wiki={wiki} />
        ) : (
          !slug && gradoviStanje.status !== 'greska' && (
            <section className="lista uplivavanje">
              <span className="nadnaslov">Destinacije</span>
              <h2>Svi gradovi</h2>
              {gradoviStanje.status === 'ucitavanje' && <Ucitavanje />}
              <div className="cipovi">
                {gradovi.map((g) => (
                  <button key={g.slug} className="cip" onClick={() => idiNa(g)}>
                    {g.naziv}
                  </button>
                ))}
              </div>
            </section>
          )
        )}
        {!izabran && !slug && <SveUsluge />}
      </main>
    </>
  )
}
