import { Link } from 'react-router-dom'
import { JEDINICA_CENE, formatTrajanje, nadjiKategoriju, nadjiPonudjaca, ocenaUsluge, pocetnaCena } from '../data/usluge'
import { nadjiGrad } from '../data/gradovi'
import { useValuta } from '../valuta/ValutaContext'
import Ocena from './Ocena'

export default function KarticaUsluge({ usluga, style, prikaziGrad = false, animacija = true }) {
  const { formatCena } = useValuta()
  const kategorija = nadjiKategoriju(usluga.kategorija)
  const ponudjac = nadjiPonudjaca(usluga.ponudjac)
  const ocena = ocenaUsluge(usluga)
  const cena = pocetnaCena(usluga)

  return (
    <Link to={`/usluga/${usluga.id}`} className={`kartica-usluge${animacija ? " uplivavanje" : ""}`} style={style}>
      <div className="kartica-usluge-slika">
        <img src={usluga.slike[0]?.url} alt={usluga.naziv} loading="lazy" />
        <span className="znacka">{kategorija.ikona} {kategorija.jednina}</span>
      </div>
      <div className="kartica-usluge-telo">
        <div className="kartica-usluge-meta">
          <Ocena {...ocena} />
          <span className="tiho">· {formatTrajanje(usluga.trajanje)}</span>
          {prikaziGrad && <span className="tiho">· 📍 {nadjiGrad(usluga.grad)?.naziv}</span>}
        </div>
        <h3>{usluga.naziv}</h3>
        <p className="kartica-usluge-opis">{usluga.kratakOpis}</p>
        <div className="kartica-usluge-dno">
          <span className="tiho">{ponudjac.ime}</span>
          <span className="cena">
            <small>od</small> {formatCena(cena.iznos)} <small>{JEDINICA_CENE[cena.po]}</small>
          </span>
        </div>
      </div>
    </Link>
  )
}
