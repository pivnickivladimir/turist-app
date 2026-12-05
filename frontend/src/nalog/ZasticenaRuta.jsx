import { Navigate, useLocation } from 'react-router-dom'
import { Ucitavanje } from '../components/Stanje'
import { useNalog } from './NalogContext'

// Stranica samo za prijavljene (i, ako je zadata, samo za datu ulogu, npr. "ADMIN").
// Gost ide na prijavu i posle nje se vraća ovde (state.od).
export default function ZasticenaRuta({ uloga, children }) {
  const { status, korisnik } = useNalog()
  const location = useLocation()

  if (status === 'provera') {
    return (
      <main className="sadrzaj stranica">
        <Ucitavanje />
      </main>
    )
  }
  if (!korisnik) return <Navigate to="/prijava" state={{ od: location.pathname }} replace />
  if (uloga && !korisnik.uloge?.includes(uloga)) {
    return (
      <main className="sadrzaj stranica">
        <p className="tiho">Nemate pristup ovoj stranici.</p>
      </main>
    )
  }
  return children
}
