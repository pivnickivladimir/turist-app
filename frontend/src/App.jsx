import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import NalogMeni from './nalog/NalogMeni'
import ZasticenaRuta from './nalog/ZasticenaRuta'
import { AdminUsluga, AdminUsluge } from './pages/AdminUsluge'
import { AdminZahtev, AdminZahtevi } from './pages/AdminZahtevi'
import FormaUsluge from './pages/FormaUsluge'
import MojeUsluge from './pages/MojeUsluge'
import Omiljene from './pages/Omiljene'
import Nalog, { NalogProfil } from './pages/Nalog'
import Pocetna from './pages/Pocetna'
import PostaniPonudjac from './pages/PostaniPonudjac'
import PromocijaUsluge from './pages/PromocijaUsluge'
import AdminPromocije from './pages/AdminPromocije'
import Prijava from './pages/Prijava'
import { MojeRezervacije, RezervacijeGostiju } from './pages/Rezervacije'
import Ponudjac from './pages/Ponudjac'
import Usluga from './pages/Usluga'
import Usluge from './pages/Usluge'
import BiracValute from './valuta/BiracValute'

// Pri prelasku na novu stranicu vrati se na vrh (osim između pogleda na mapi).
function NaVrh() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (!pathname.startsWith('/grad/') && pathname !== '/') window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <NaVrh />
      <header className="zaglavlje">
        <Link to="/" className="logo">
          <img className="logo-znak" src="/logo-kapija.svg" alt="" aria-hidden="true" />
          <span className="logo-naziv">Kapija</span>
        </Link>
        <div className="zaglavlje-desno">
          <BiracValute />
          <NalogMeni />
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Pocetna />} />
        <Route path="/grad/:slug" element={<Pocetna />} />
        <Route path="/usluge/:slug" element={<Usluge />} />
        <Route path="/usluga/:slug" element={<Usluga />} />
        <Route path="/ponudjac/:slug" element={<Ponudjac />} />
        <Route path="/prijava" element={<Prijava />} />
        <Route path="/registracija" element={<Prijava registracija />} />
        <Route path="/nalog" element={<ZasticenaRuta><Nalog /></ZasticenaRuta>}>
          <Route index element={<NalogProfil />} />
          <Route path="omiljene" element={<Omiljene />} />
          <Route path="rezervacije" element={<MojeRezervacije />} />
          <Route path="rezervacije-gostiju" element={<ZasticenaRuta uloga="PONUDJAC"><RezervacijeGostiju /></ZasticenaRuta>} />
          <Route path="usluge" element={<ZasticenaRuta uloga="PONUDJAC"><MojeUsluge /></ZasticenaRuta>} />
          <Route path="usluge/nova" element={<ZasticenaRuta uloga="PONUDJAC"><FormaUsluge /></ZasticenaRuta>} />
          <Route path="usluge/:slug" element={<ZasticenaRuta uloga="PONUDJAC"><FormaUsluge /></ZasticenaRuta>} />
          <Route path="usluge/:slug/promocija" element={<ZasticenaRuta uloga="PONUDJAC"><PromocijaUsluge /></ZasticenaRuta>} />
        </Route>
        <Route path="/postani-ponudjac" element={<ZasticenaRuta><PostaniPonudjac /></ZasticenaRuta>} />
        <Route path="/admin/zahtevi" element={<ZasticenaRuta uloga="ADMIN"><AdminZahtevi /></ZasticenaRuta>} />
        <Route path="/admin/usluge" element={<ZasticenaRuta uloga="ADMIN"><AdminUsluge /></ZasticenaRuta>} />
        <Route path="/admin/usluge/:slug" element={<ZasticenaRuta uloga="ADMIN"><AdminUsluga /></ZasticenaRuta>} />
        <Route path="/admin/promocije" element={<ZasticenaRuta uloga="ADMIN"><AdminPromocije /></ZasticenaRuta>} />
        <Route path="/admin/zahtevi/:id" element={<ZasticenaRuta uloga="ADMIN"><AdminZahtev /></ZasticenaRuta>} />
        <Route path="*" element={<main className="sadrzaj stranica"><p className="tiho">Stranica ne postoji.</p></main>} />
      </Routes>
      <footer className="podnozje">
        <p>
          Demo verzija: ponuđači, usluge i recenzije su izmišljeni primeri. Fotografije:{' '}
          <a href="https://commons.wikimedia.org" target="_blank" rel="noreferrer">Wikimedia Commons</a> (autori navedeni uz
          uvećane slike). Opisi gradova:{' '}
          <a href="https://sr.wikipedia.org" target="_blank" rel="noreferrer">Wikipedia</a>.{' '}
          <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">Rates By Exchange Rate API</a>.
        </p>
      </footer>
    </>
  )
}
