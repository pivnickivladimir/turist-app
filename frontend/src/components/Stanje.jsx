import { Link } from 'react-router-dom'

// Prikaz dok se podaci učitavaju sa servera.
export function Ucitavanje({ tekst = 'Učitavam…' }) {
  return (
    <div className="skelet" aria-label={tekst} role="status">
      <span /><span /><span />
    </div>
  )
}

// Prikaz greške: 404 dobija poruku „nije pronađen“, ostale greške mogućnost da se pokuša ponovo.
export function Greska({ greska, nijePronadjeno = 'Stranica nije pronađena.' }) {
  const nema = greska?.status === 404
  return (
    <div className="stanje-greska uplivavanje" role="alert">
      <p className="tiho">{nema ? nijePronadjeno : greska?.message ?? 'Došlo je do greške.'}</p>
      {nema ? (
        <Link className="izvor" to="/">← Nazad na mapu</Link>
      ) : (
        <button className="dugme dugme-sporedno" onClick={() => window.location.reload()}>Pokušaj ponovo</button>
      )}
    </div>
  )
}

// Cela stranica u stanju učitavanja ili greške.
export function StanjeStranice({ stanje, nijePronadjeno }) {
  return (
    <main className="sadrzaj stranica">
      {stanje.status === 'greska' ? <Greska greska={stanje.greska} nijePronadjeno={nijePronadjeno} /> : <Ucitavanje />}
    </main>
  )
}
