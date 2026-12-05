import { Link, useNavigate, useParams } from 'react-router-dom'
import MapaSrbije from '../components/MapaSrbije'
import OpisGrada from '../components/OpisGrada'
import Pretraga from '../components/Pretraga'
import SveUsluge from '../components/SveUsluge'
import { gradovi, nadjiGrad } from '../data/gradovi'
import { useWikiOpis } from '../utils/useWikiOpis'

export default function Pocetna() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const izabran = slug ? nadjiGrad(slug) : null
  const wiki = useWikiOpis(izabran?.wiki)
  const idiNa = (g) => navigate(`/grad/${g.slug}`)

  return (
    <>
      <div className={`scena${izabran ? ' ima-izbor' : ''}`}>
        <MapaSrbije izabran={izabran} onIzbor={idiNa} />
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
              <span className="nadnaslov">Srbija · {gradovi.length} gradova</span>
              <h1>Otkrijte Srbiju sa lokalnim vodičima i domaćinima</h1>
              <p className="tiho">Izaberite grad na mapi ili ga potražite.</p>
              <Pretraga onIzbor={idiNa} />
            </div>
          )}
        </div>
      </div>

      <main className="sadrzaj">
        {slug && !izabran && <p className="tiho">Grad nije pronađen.</p>}
        {izabran ? (
          <OpisGrada key={izabran.slug} grad={izabran} wiki={wiki} />
        ) : (
          <section className="lista uplivavanje">
            <span className="nadnaslov">Destinacije</span>
            <h2>Svi gradovi</h2>
            <div className="cipovi">
              {gradovi.map((g) => (
                <button key={g.slug} className="cip" onClick={() => idiNa(g)}>
                  {g.naziv}
                </button>
              ))}
            </div>
          </section>
        )}
        {!izabran && !slug && <SveUsluge />}
      </main>
    </>
  )
}
