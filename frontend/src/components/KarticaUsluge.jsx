import { Link } from 'react-router-dom'
import { useGrad, useKategorija } from '../api'
import { JEDINICA_CENE, formatTrajanje, pocetnaCena } from '../utils/usluge'
import { useValuta } from '../valuta/ValutaContext'
import Ocena from './Ocena'
import SrceOmiljeno from './SrceOmiljeno'
import ZamenskaSlika from './ZamenskaSlika'

// usluga: kratak oblik iz GET /api/usluge (ponuđač je ugnežđen, ocenu računa backend).
// oznaka: npr. 'Promovisano' ili 'Preporučeno' (plaćena promocija), prikazuje se preko slike.
export default function KarticaUsluge({ usluga, style, prikaziGrad = false, animacija = true, oznaka }) {
  const { formatCena } = useValuta()
  const kategorija = useKategorija(usluga.kategorija)
  const grad = useGrad(usluga.grad)
  const cena = pocetnaCena(usluga)

  // Srce je van linka (dugme ne sme biti unutar <a>), pa ih drži zajednički omotač.
  return (
    <div className={`kartica-omot${animacija ? ' uplivavanje' : ''}${oznaka ? ' promovisana' : ''}`} style={style}>
      <Link to={`/usluga/${usluga.slug}`} className="kartica-usluge">
        <div className="kartica-usluge-slika">
          {usluga.slike.length > 0
            ? <img src={usluga.slike[0].url} alt={usluga.naziv} loading="lazy" />
            : <ZamenskaSlika kategorija={kategorija} tekst={usluga.naziv} />}
          {kategorija && <span className="znacka">{kategorija.ikona} {kategorija.jednina}</span>}
          {oznaka && <span className="znacka-promocije">{oznaka}</span>}
        </div>
        <div className="kartica-usluge-telo">
          <div className="kartica-usluge-meta">
            <Ocena {...usluga.ocena} />
            <span className="tiho">· {formatTrajanje(usluga.trajanje)}</span>
            {prikaziGrad && grad && <span className="tiho">· 📍 {grad.naziv}</span>}
          </div>
          <h3>{usluga.naziv}</h3>
          <p className="kartica-usluge-opis">{usluga.kratakOpis}</p>
          <div className="kartica-usluge-dno">
            <span className="tiho">{usluga.ponudjac.ime}</span>
            <span className="cena">
              <small>od</small> {formatCena(cena.iznos)} <small>{JEDINICA_CENE[cena.po]}</small>
            </span>
          </div>
        </div>
      </Link>
      <SrceOmiljeno slug={usluga.slug} naziv={usluga.naziv} />
    </div>
  )
}
