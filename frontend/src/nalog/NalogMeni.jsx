import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { punoIme } from '../api/auth'
import Avatar from '../components/Avatar'
import { useNalog } from './NalogContext'

// Desni deo zaglavlja: "Prijava" za goste, ime i padajući meni za prijavljene.
export default function NalogMeni() {
  const { korisnik, status, jePonudjac, jeAdmin, odjavi } = useNalog()
  const location = useLocation()
  const [otvoren, setOtvoren] = useState(false)

  if (status === 'provera') return null

  if (!korisnik) {
    return (
      <Link className="nalog-dugme" to="/prijava" state={{ od: location.pathname }}>
        Prijava
      </Link>
    )
  }

  const zatvori = () => setOtvoren(false)
  const naCekanju = korisnik.zahtevPonudjaca === 'NA_CEKANJU'

  return (
    <div className="nalog-meni" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOtvoren(false)}>
      <button className="nalog-dugme" onClick={() => setOtvoren((o) => !o)} aria-expanded={otvoren} aria-haspopup="menu">
        <Avatar ime={punoIme(korisnik)} velicina={26} />
        <span className="nalog-ime">{korisnik.ime.split(' ')[0]}</span>
      </button>
      {otvoren && (
        <div className="nalog-lista" role="menu">
          <div className="nalog-zaglavlje">
            <strong>{punoIme(korisnik)}</strong>
            <span className="tiho mali">{korisnik.email}</span>
            <span className="nalog-uloge">
              <span className="jezik">Turista</span>
              {jePonudjac && <span className="jezik">Ponuđač</span>}
              {jeAdmin && <span className="jezik">Admin</span>}
            </span>
          </div>
          <Link role="menuitem" to="/nalog" onClick={zatvori}>
            Moj nalog
          </Link>
          <Link role="menuitem" to="/nalog/omiljene" onClick={zatvori}>
            Omiljene
          </Link>
          <Link role="menuitem" to="/nalog/rezervacije" onClick={zatvori}>
            Rezervacije
          </Link>
          {jePonudjac ? (
            <>
              <Link role="menuitem" to="/nalog/usluge" onClick={zatvori}>
                Moje usluge
              </Link>
              <Link role="menuitem" to="/nalog/rezervacije-gostiju" onClick={zatvori}>
                Rezervacije gostiju
              </Link>
              <Link role="menuitem" to={`/ponudjac/${korisnik.ponudjac}`} onClick={zatvori}>
                Moj javni profil
              </Link>
            </>
          ) : (
            <Link role="menuitem" to="/postani-ponudjac" onClick={zatvori}>
              {naCekanju ? 'Zahtev za ponuđača (na čekanju)' : 'Postani davalac usluga'}
            </Link>
          )}
          {jeAdmin && (
            <>
              <Link role="menuitem" to="/admin/zahtevi" onClick={zatvori}>
                Zahtevi ponuđača
              </Link>
              <Link role="menuitem" to="/admin/usluge" onClick={zatvori}>
                Usluge na odobrenju
              </Link>
              <Link role="menuitem" to="/admin/promocije" onClick={zatvori}>
                Promocije
              </Link>
            </>
          )}
          <button
            role="menuitem"
            onClick={() => {
              zatvori()
              odjavi()
            }}
          >
            Odjavi se
          </button>
        </div>
      )}
    </div>
  )
}
