import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useNazivGrada } from '../api'
import { ocistiKes } from '../api/klijent'
import {
  adminPromocije, iskljuciPromociju, NAZIV_STATUSA_PROMOCIJE, NAZIV_TIPA, odbijPromociju, ukljuciPromociju,
} from '../api/promocije'
import OznakaStatusa from '../components/OznakaStatusa'
import Polje from '../components/Polje'
import { Greska, Ucitavanje } from '../components/Stanje'
import { datum } from '../utils/datum'
import { useUcitavanje } from '../utils/useUcitavanje'

const FILTERI = [
  ['NA_CEKANJU', 'Čekaju uplatu'],
  ['AKTIVNA', 'Aktivne'],
  ['ISTEKLA', 'Istekle'],
  ['', 'Sve'],
]

const dinari = (n) => `${n.toLocaleString('sr-Latn-RS')} RSD`

// "/admin/promocije": faza 1, admin uključuje promociju kad stigne uplata sa pozivom na broj (PROMO-…).
export default function AdminPromocije() {
  const [parametri, setParametri] = useSearchParams()
  const sirov = parametri.get('status')
  const filter = sirov === null ? 'NA_CEKANJU' : sirov === 'sve' ? '' : sirov
  const ucitaj = useCallback(() => adminPromocije(filter), [filter])
  const lista = useUcitavanje(ucitaj)

  return (
    <main className="sadrzaj stranica admin">
      <span className="nadnaslov">Administracija</span>
      <h1>Promocije</h1>
      <p className="tiho">
        Kad stigne uplata sa pozivom na broj, uključite promociju: važi od tog trenutka 7 ili 30 dana.
        Mesta (5 u listi po kategoriji u gradu, 3 „Preporučeno“ po gradu) proveravaju se pri uključenju.
      </p>
      <div className="tabovi admin-filteri" role="tablist">
        {FILTERI.map(([vrednost, naziv]) => (
          <button key={naziv} role="tab" aria-selected={filter === vrednost}
            className={`tab${filter === vrednost ? ' aktivan' : ''}`}
            onClick={() => setParametri(vrednost === 'NA_CEKANJU' ? {} : { status: vrednost || 'sve' })}>
            {naziv}
          </button>
        ))}
      </div>

      {lista.status === 'ucitavanje' && <Ucitavanje />}
      {lista.status === 'greska' && <Greska greska={lista.greska} />}
      {lista.status === 'ok' && lista.podaci.length === 0 && <p className="prazno tiho">Nema promocija.</p>}
      {lista.status === 'ok' && lista.podaci.length > 0 && (
        <ul className="lista-promocija">
          {lista.podaci.map((p) => <RedAdmin key={p.id} p={p} posle={lista.osvezi} />)}
        </ul>
      )}
    </main>
  )
}

function RedAdmin({ p, posle }) {
  const nazivGrada = useNazivGrada()
  const [stanje, setStanje] = useState({ radi: false, greska: null })
  const [odbijanje, setOdbijanje] = useState(false)
  const [razlog, setRazlog] = useState('')

  async function uradi(poziv) {
    setStanje({ radi: true, greska: null })
    try {
      await poziv()
      // Javni prikaz (Preporučeno, Promovisano) se menja odmah.
      ocistiKes(['/promocije'])
      posle()
    } catch (g) {
      setStanje({ radi: false, greska: g })
    }
  }

  const ukljuci = () => {
    if (window.confirm(`Uplata ${dinari(p.cena)} sa pozivom ${p.poziv} je stigla? Promocija počinje odmah.`)) {
      uradi(() => ukljuciPromociju(p.id))
    }
  }
  const iskljuci = () => {
    if (window.confirm('Isključiti promociju pre isteka?')) uradi(() => iskljuciPromociju(p.id))
  }

  return (
    <li className="red-promocije">
      <span className="red-promocije-glavno">
        <strong>
          {p.usluga.slug ? <Link to={`/usluga/${p.usluga.slug}`}>{p.usluga.naziv}</Link> : p.usluga.naziv}
        </strong>
        <span className="tiho mali">
          {p.ponudjac.ime} · {nazivGrada(p.usluga.grad)} · {NAZIV_TIPA[p.tip]}, {p.dana} dana · <strong>{dinari(p.cena)}</strong>
        </span>
        <span className="tiho mali">
          Poziv na broj <code>{p.poziv}</code> · zahtev {datum(p.poslato, true)}
          {p.pocetak && <> · važi {datum(p.pocetak, true)} – {datum(p.kraj, true)}</>}
        </span>
        {p.razlogOdbijanja && <span className="red-usluge-napomena odbijena mali">Razlog: {p.razlogOdbijanja}</span>}
        {odbijanje && (
          <form className="odbijanje-rezervacije" onSubmit={(e) => { e.preventDefault(); uradi(() => odbijPromociju(p.id, razlog)) }}>
            <Polje kao="textarea" rows={2} oznaka="Razlog odbijanja (vidi ga ponuđač)" name={`razlog-${p.id}`} value={razlog}
              maxLength={500} onChange={(e) => setRazlog(e.target.value)} greska={stanje.greska?.polja?.razlog} />
            <div className="red-usluge-akcije">
              <button className="dugme dugme-sporedno" type="button" onClick={() => setOdbijanje(false)}>Nazad</button>
              <button className="dugme dugme-sporedno dugme-opasno" type="submit" disabled={stanje.radi}>Odbij</button>
            </div>
          </form>
        )}
        {stanje.greska && !stanje.greska.polja?.razlog && <span className="polje-greska">{stanje.greska.message}</span>}
      </span>
      <span className="red-promocije-desno">
        <OznakaStatusa status={p.status} nazivi={NAZIV_STATUSA_PROMOCIJE} />
        {p.status === 'NA_CEKANJU' && !odbijanje && (
          <>
            <button className="dugme" onClick={ukljuci} disabled={stanje.radi}>Uplata stigla: uključi</button>
            <button className="dugme dugme-sporedno dugme-opasno" onClick={() => setOdbijanje(true)} disabled={stanje.radi}>Odbij</button>
          </>
        )}
        {p.status === 'AKTIVNA' && (
          <button className="dugme dugme-sporedno dugme-opasno" onClick={iskljuci} disabled={stanje.radi}>Isključi</button>
        )}
      </span>
    </li>
  )
}
