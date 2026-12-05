import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { novaRezervacija } from '../api/rezervacije'
import { useNalog } from '../nalog/NalogContext'
import { JEDINICA_CENE, cenaZa, maksimumLjudi } from '../utils/usluge'
import { useValuta } from '../valuta/ValutaContext'
import Polje from './Polje'

// Datum u obliku YYYY-MM-DD po lokalnom vremenu (za <input type="date">).
function isoDatum(d) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function zaDana(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return isoDatum(d)
}

// Desno na stranici usluge: cene po broju osoba i zahtev za rezervaciju (docs/API.md, „Rezervacije“).
export default function KutijaCene({ usluga }) {
  const { formatCena } = useValuta()
  const { korisnik } = useNalog()
  const navigate = useNavigate()
  const location = useLocation()
  const max = maksimumLjudi(usluga)
  const [ljudi, setLjudi] = useState(Math.min(2, max))
  const [datum, setDatum] = useState('')
  const [napomena, setNapomena] = useState('')
  const [stanje, setStanje] = useState({ salje: false, greska: null, poslato: false })
  const rez = cenaZa(usluga, ljudi)
  const svoja = korisnik?.ponudjac && korisnik.ponudjac === usluga.ponudjac.slug

  async function posalji(e) {
    e.preventDefault()
    if (!korisnik) {
      navigate('/prijava', { state: { od: location.pathname } })
      return
    }
    if (!datum) {
      setStanje({ salje: false, greska: { polja: { datum: 'Izaberite datum.' } }, poslato: false })
      return
    }
    setStanje({ salje: true, greska: null, poslato: false })
    try {
      await novaRezervacija({ usluga: usluga.slug, datum, brojOsoba: ljudi, napomena })
      setStanje({ salje: false, greska: null, poslato: true })
      setNapomena('')
    } catch (g) {
      setStanje({ salje: false, greska: g, poslato: false })
    }
  }

  const polja = stanje.greska?.polja ?? {}
  const opstaGreska = stanje.greska && (polja.usluga ?? (Object.keys(polja).length === 0 ? stanje.greska.message : null))

  return (
    <aside className="kutija-cene">
      <div className="kutija-cene-naslov">
        <span className="tiho">Broj osoba</span>
        <div className="brojac">
          <button type="button" onClick={() => setLjudi((n) => Math.max(1, n - 1))} disabled={ljudi <= 1} aria-label="Manje">−</button>
          <span>{ljudi}</span>
          <button type="button" onClick={() => setLjudi((n) => Math.min(max, n + 1))} disabled={ljudi >= max} aria-label="Više">+</button>
        </div>
      </div>
      {polja.brojOsoba && <p className="polje-greska">{polja.brojOsoba}</p>}

      <ul className="stepeni">
        {usluga.cene.map((c) => (
          <li key={c.oznaka} className={rez?.stepen === c ? 'aktivan' : ''}>
            <span>{c.oznaka}</span>
            <span>
              <strong>{formatCena(c.iznos)}</strong> <small className="tiho">{JEDINICA_CENE[c.po]}</small>
            </span>
          </li>
        ))}
      </ul>

      {rez && (
        <div className="ukupno">
          <span>{usluga.cene.some((c) => c.po === 'noc') ? 'Ukupno za jednu noć' : 'Ukupno'}</span>
          <strong>{formatCena(rez.ukupno)}</strong>
        </div>
      )}

      {svoja ? (
        <p className="kutija-cene-poruka">Ovo je vaša usluga. Zahteve gostiju vidite u nalogu, u tabu „Rezervacije gostiju“.</p>
      ) : stanje.poslato ? (
        <div className="kutija-cene-poruka uspeh uplivavanje" role="status">
          <strong>✓ Zahtev je poslat.</strong> Kad ponuđač prihvati, platićete karticom u nalogu.{' '}
          <Link to="/nalog/rezervacije">Moje rezervacije →</Link>
        </div>
      ) : (
        <form className="forma-rezervacije" onSubmit={posalji} noValidate>
          <Polje oznaka="Datum" name="datum" type="date" min={zaDana(1)} max={zaDana(365)} value={datum}
            onChange={(e) => setDatum(e.target.value)} greska={polja.datum} />
          <Polje kao="textarea" rows={2} oznaka="Napomena za ponuđača (opciono)" name="napomena" value={napomena}
            maxLength={500} onChange={(e) => setNapomena(e.target.value)} greska={polja.napomena}
            placeholder="Npr. vreme polaska, jezik, deca u grupi" />
          {opstaGreska && <p className="forma-greska" role="alert">{opstaGreska}</p>}
          <button className="dugme dugme-puno" type="submit" disabled={stanje.salje || !rez}>
            {stanje.salje ? 'Slanje…' : korisnik ? 'Pošalji zahtev za rezervaciju' : 'Prijavite se za rezervaciju'}
          </button>
          <p className="kutija-cene-napomena tiho">Plaćate karticom tek kad ponuđač prihvati zahtev.</p>
        </form>
      )}
      <p className="kutija-cene-napomena tiho">Cene su informativne i preračunate po dnevnom kursu. Naplata je u dinarima.</p>
    </aside>
  )
}
