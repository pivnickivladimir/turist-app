import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useNalog } from '../nalog/NalogContext'
import { useOmiljene } from '../nalog/OmiljeneContext'

// Srce "prati uslugu". Gost ide na prijavu i posle nje se vraća na istu stranicu.
// varijanta: 'kartica' (okruglo dugme preko slike) ili 'detalj' (dugme sa tekstom).
export default function SrceOmiljeno({ slug, naziv, varijanta = 'kartica' }) {
  const { korisnik } = useNalog()
  const { jeOmiljena, prebaci } = useOmiljene()
  const navigate = useNavigate()
  const location = useLocation()
  const [greska, setGreska] = useState(false)
  const puno = jeOmiljena(slug)

  async function klik(e) {
    e.preventDefault()
    e.stopPropagation()
    if (!korisnik) {
      navigate('/prijava', { state: { od: location.pathname } })
      return
    }
    setGreska(false)
    try {
      await prebaci(slug)
    } catch {
      setGreska(true)
    }
  }

  const opis = puno ? `Ukloni „${naziv}“ iz omiljenih` : `Dodaj „${naziv}“ u omiljene`
  return (
    <button type="button" className={`srce srce-${varijanta}${puno ? ' puno' : ''}${greska ? ' greska' : ''}`}
      onClick={klik} aria-pressed={puno} aria-label={opis} title={greska ? 'Nije uspelo, pokušajte ponovo.' : opis}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20.5s-7.5-4.6-9.6-9.2C.9 8 2.6 4.2 6.3 3.6c2.2-.4 4.2.7 5.7 2.6 1.5-1.9 3.5-3 5.7-2.6 3.7.6 5.4 4.4 3.9 7.7-2.1 4.6-9.6 9.2-9.6 9.2z" />
      </svg>
      {varijanta === 'detalj' && <span>{puno ? 'Sačuvano u omiljenima' : 'Sačuvaj u omiljene'}</span>}
    </button>
  )
}
