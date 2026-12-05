import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Polje from '../components/Polje'
import { useNalog } from '../nalog/NalogContext'

// Jedna komponenta za "/prijava" i "/registracija".
export default function Prijava({ registracija = false }) {
  const { status, prijavi, registruj } = useNalog()
  const navigate = useNavigate()
  const location = useLocation()
  // Posle prijave vraćamo korisnika tamo odakle je došao (npr. zaštićena stranica).
  const nazad = location.state?.od ?? '/'

  const [podaci, setPodaci] = useState({ ime: '', prezime: '', telefon: '', email: '', lozinka: '' })
  const [greska, setGreska] = useState(null)
  const [salje, setSalje] = useState(false)

  if (status === 'prijavljen' && !salje) return <Navigate to={nazad} replace />

  const promeni = (e) => setPodaci((p) => ({ ...p, [e.target.name]: e.target.value }))

  async function posalji(e) {
    e.preventDefault()
    setSalje(true)
    setGreska(null)
    try {
      if (registracija) await registruj(podaci)
      else await prijavi({ email: podaci.email, lozinka: podaci.lozinka })
      navigate(nazad, { replace: true })
    } catch (g) {
      setGreska(g)
      setSalje(false)
    }
  }

  const polja = greska?.polja ?? {}

  return (
    <main className="sadrzaj stranica stranica-forme">
      <form className="kartica-forme uplivavanje" onSubmit={posalji} noValidate key={registracija ? 'r' : 'p'}>
        <span className="nadnaslov">{registracija ? 'Novi nalog' : 'Dobro došli nazad'}</span>
        <h1>{registracija ? 'Registracija' : 'Prijava'}</h1>
        {registracija && <p className="slogan">Dođeš kao gost, odeš kao prijatelj!</p>}
        <p className="tiho">
          {registracija
            ? 'Napravite nalog za razgledanje i rezervacije. Kasnije možete i sami da ponudite svoje usluge.'
            : 'Prijavite se da biste nastavili.'}
        </p>

        {registracija && (
          <>
            <div className="polja-red">
              <Polje oznaka="Ime" name="ime" autoComplete="given-name" value={podaci.ime} onChange={promeni} greska={polja.ime} required />
              <Polje oznaka="Prezime" name="prezime" autoComplete="family-name" value={podaci.prezime} onChange={promeni} greska={polja.prezime} required />
            </div>
            <Polje oznaka="Telefon (opciono)" name="telefon" type="tel" autoComplete="tel" value={podaci.telefon} onChange={promeni}
              greska={polja.telefon} napomena="Za kontakt u vezi sa rezervacijama." />
          </>
        )}
        <Polje oznaka="Email" name="email" type="email" autoComplete="email" value={podaci.email} onChange={promeni} greska={polja.email} required />
        <Polje
          oznaka="Lozinka"
          name="lozinka"
          type="password"
          autoComplete={registracija ? 'new-password' : 'current-password'}
          value={podaci.lozinka}
          onChange={promeni}
          greska={polja.lozinka}
          napomena={registracija ? 'Najmanje 8 znakova.' : undefined}
          required
        />

        {greska && Object.keys(polja).length === 0 && (
          <p className="forma-greska" role="alert">{greska.message}</p>
        )}

        <button className="dugme dugme-puno" type="submit" disabled={salje}>
          {salje ? 'Sačekajte…' : registracija ? 'Napravi nalog' : 'Prijavi se'}
        </button>

        <p className="forma-prelaz tiho">
          {registracija ? 'Već imate nalog? ' : 'Nemate nalog? '}
          <Link to={registracija ? '/prijava' : '/registracija'} state={location.state}>
            {registracija ? 'Prijavite se' : 'Registrujte se'}
          </Link>
        </p>
      </form>
    </main>
  )
}
