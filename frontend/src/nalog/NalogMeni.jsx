import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { useNalog } from './NalogContext'

// Desni deo zaglavlja: "Prijava" za goste, ime i padajući meni za prijavljene.
export default function NalogMeni() {
  const { korisnik, status, jePonudjac, odjavi } = useNalog()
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

  return (
    <div className="nalog-meni" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOtvoren(false)}>
      <button className="nalog-dugme" onClick={() => setOtvoren((o) => !o)} aria-expanded={otvoren} aria-haspopup="menu">
        <Avatar ime={korisnik.ime} velicina={26} />
        <span className="nalog-ime">{korisnik.ime.split(' ')[0]}</span>
      </button>
      {otvoren && (
        <div className="nalog-lista" role="menu">
          <div className="nalog-zaglavlje">
            <strong>{korisnik.ime}</strong>
            <span className="tiho mali">{korisnik.email}</span>
            <span className="nalog-uloge">
              <span className="jezik">Turista</span>
              {jePonudjac && <span className="jezik">Ponuđač</span>}
            </span>
          </div>
          {jePonudjac && (
            <Link role="menuitem" to={`/ponudjac/${korisnik.ponudjac}`} onClick={() => setOtvoren(false)}>
              Moj javni profil
            </Link>
          )}
          <button
            role="menuitem"
            onClick={() => {
              setOtvoren(false)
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
