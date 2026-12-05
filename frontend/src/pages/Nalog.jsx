import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { promeniLozinku, punoIme } from '../api/auth'
import Avatar from '../components/Avatar'
import Polje from '../components/Polje'
import { useNalog } from '../nalog/NalogContext'
import { datum } from '../utils/datum'

// Tabovi naloga (podstranice /nalog/...). samoPonudjac: vidi ih samo uloga PONUDJAC; uskoro: još ne postoje.
const TABOVI = [
  { naziv: 'Profil', putanja: '/nalog' },
  { naziv: 'Moje usluge', putanja: '/nalog/usluge', samoPonudjac: true },
  { naziv: 'Omiljene', putanja: '/nalog/omiljene' },
  { naziv: 'Rezervacije', putanja: '/nalog/rezervacije' },
  { naziv: 'Rezervacije gostiju', putanja: '/nalog/rezervacije-gostiju', samoPonudjac: true },
]

// "/nalog": kontrolna tabla prijavljenog korisnika. Zaglavlje i tabovi su zajednički, a tab je podstranica (Outlet).
export default function Nalog() {
  const { korisnik, jePonudjac, jeAdmin } = useNalog()

  return (
    <main className="sadrzaj stranica nalog-stranica uplivavanje">
      <header className="nalog-glava">
        <Avatar ime={punoIme(korisnik)} velicina={64} />
        <div>
          <span className="nadnaslov">Moj nalog</span>
          <h1>{punoIme(korisnik)}</h1>
          <p className="tiho mali">
            {korisnik.email}
            {korisnik.clanOd && <> · član od {datum(korisnik.clanOd)}</>}
          </p>
          <span className="nalog-uloge">
            <span className="jezik">Turista</span>
            {jePonudjac && <span className="jezik">Ponuđač</span>}
            {jeAdmin && <span className="jezik">Admin</span>}
          </span>
        </div>
        <div className="nalog-glava-akcije">
          {jePonudjac ? (
            <Link className="dugme dugme-sporedno" to={`/ponudjac/${korisnik.ponudjac}`}>Moj javni profil</Link>
          ) : (
            <Link className="dugme dugme-sporedno" to="/postani-ponudjac">
              {korisnik.zahtevPonudjaca === 'NA_CEKANJU' ? 'Zahtev za ponuđača (na čekanju)' : 'Postani davalac usluga'}
            </Link>
          )}
        </div>
      </header>

      <nav className="tabovi nalog-tabovi" aria-label="Delovi naloga">
        {TABOVI.filter((t) => !t.samoPonudjac || jePonudjac).map((t) =>
          t.uskoro ? (
            <span key={t.naziv} className="tab tab-uskoro" aria-disabled="true">
              {t.naziv} <span className="tab-broj">uskoro</span>
            </span>
          ) : (
            <NavLink key={t.naziv} to={t.putanja} end={t.putanja === '/nalog'}
              className={({ isActive }) => `tab${isActive ? ' aktivan' : ''}`}>
              {t.naziv}
            </NavLink>
          ),
        )}
      </nav>

      <Outlet />
    </main>
  )
}

// "/nalog" (tab Profil): lični podaci i promena lozinke.
export function NalogProfil() {
  const { korisnik } = useNalog()
  return (
    <>
      {!korisnik.prezime && (
        <p className="nalog-obavestenje" role="status">Dopunite prezime u ličnim podacima.</p>
      )}
      <div className="nalog-mreza">
        <LicniPodaci />
        <PromenaLozinke />
      </div>
    </>
  )
}

function LicniPodaci() {
  const { korisnik, izmeniProfil } = useNalog()
  const [podaci, setPodaci] = useState({
    ime: korisnik.ime,
    prezime: korisnik.prezime ?? '',
    telefon: korisnik.telefon ?? '',
  })
  const [stanje, setStanje] = useState({ salje: false, greska: null, sacuvano: false })

  const promeni = (e) => {
    setPodaci((p) => ({ ...p, [e.target.name]: e.target.value }))
    setStanje((s) => ({ ...s, sacuvano: false }))
  }

  async function sacuvaj(e) {
    e.preventDefault()
    setStanje({ salje: true, greska: null, sacuvano: false })
    try {
      const k = await izmeniProfil(podaci)
      // Prikazujemo ono što je backend sačuvao (npr. sređen telefon).
      setPodaci({ ime: k.ime, prezime: k.prezime ?? '', telefon: k.telefon ?? '' })
      setStanje({ salje: false, greska: null, sacuvano: true })
    } catch (g) {
      setStanje({ salje: false, greska: g, sacuvano: false })
    }
  }

  const polja = stanje.greska?.polja ?? {}
  return (
    <form className="admin-kartica nalog-forma" onSubmit={sacuvaj} noValidate>
      <h2>Lični podaci</h2>
      <div className="polja-red">
        <Polje oznaka="Ime" name="ime" autoComplete="given-name" value={podaci.ime} onChange={promeni} greska={polja.ime} required />
        <Polje oznaka="Prezime" name="prezime" autoComplete="family-name" value={podaci.prezime} onChange={promeni} greska={polja.prezime} required />
      </div>
      <Polje oznaka="Telefon (opciono)" name="telefon" type="tel" autoComplete="tel" value={podaci.telefon} onChange={promeni}
        greska={polja.telefon} napomena="Za kontakt u vezi sa rezervacijama." />
      <Polje oznaka="Email" name="email" type="email" value={korisnik.email} readOnly disabled
        napomena="Promena emaila još nije moguća." />
      {stanje.greska && Object.keys(polja).length === 0 && (
        <p className="forma-greska" role="alert">{stanje.greska.message}</p>
      )}
      <div className="nalog-forma-dno">
        <button className="dugme" type="submit" disabled={stanje.salje}>{stanje.salje ? 'Čuvanje…' : 'Sačuvaj'}</button>
        {stanje.sacuvano && <span className="forma-uspeh" role="status">✓ Sačuvano</span>}
      </div>
    </form>
  )
}

const PRAZNA_LOZINKA = { trenutna: '', nova: '', ponovo: '' }

function PromenaLozinke() {
  const [podaci, setPodaci] = useState(PRAZNA_LOZINKA)
  const [stanje, setStanje] = useState({ salje: false, greska: null, sacuvano: false })

  const promeni = (e) => {
    setPodaci((p) => ({ ...p, [e.target.name]: e.target.value }))
    setStanje((s) => ({ ...s, sacuvano: false }))
  }

  async function sacuvaj(e) {
    e.preventDefault()
    // Ponovljena lozinka se proverava samo ovde; backend dobija trenutnu i novu.
    if (podaci.nova !== podaci.ponovo) {
      setStanje({ salje: false, greska: { polja: { ponovo: 'Lozinke se ne poklapaju.' } }, sacuvano: false })
      return
    }
    setStanje({ salje: true, greska: null, sacuvano: false })
    try {
      await promeniLozinku({ trenutna: podaci.trenutna, nova: podaci.nova })
      setPodaci(PRAZNA_LOZINKA)
      setStanje({ salje: false, greska: null, sacuvano: true })
    } catch (g) {
      setStanje({ salje: false, greska: g, sacuvano: false })
    }
  }

  const polja = stanje.greska?.polja ?? {}
  return (
    <form className="admin-kartica nalog-forma" onSubmit={sacuvaj} noValidate>
      <h2>Promena lozinke</h2>
      <Polje oznaka="Trenutna lozinka" name="trenutna" type="password" autoComplete="current-password"
        value={podaci.trenutna} onChange={promeni} greska={polja.trenutna} required />
      <Polje oznaka="Nova lozinka" name="nova" type="password" autoComplete="new-password"
        value={podaci.nova} onChange={promeni} greska={polja.nova} napomena="Najmanje 8 znakova." required />
      <Polje oznaka="Ponovite novu lozinku" name="ponovo" type="password" autoComplete="new-password"
        value={podaci.ponovo} onChange={promeni} greska={polja.ponovo} required />
      {stanje.greska?.message && Object.keys(polja).length === 0 && (
        <p className="forma-greska" role="alert">{stanje.greska.message}</p>
      )}
      <div className="nalog-forma-dno">
        <button className="dugme" type="submit" disabled={stanje.salje}>
          {stanje.salje ? 'Čuvanje…' : 'Promeni lozinku'}
        </button>
        {stanje.sacuvano && <span className="forma-uspeh" role="status">✓ Lozinka je promenjena</span>}
      </div>
    </form>
  )
}
