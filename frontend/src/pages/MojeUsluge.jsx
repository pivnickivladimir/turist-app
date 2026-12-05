import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useKategorijePoId, useNazivGrada } from '../api'
import { ocistiKes } from '../api/klijent'
import { mojePromocije, NAZIV_TIPA } from '../api/promocije'
import { mojeUsluge, NAZIV_STATUSA_USLUGE, obrisiUslugu } from '../api/usluge'
import OznakaStatusa from '../components/OznakaStatusa'
import { Greska, Ucitavanje } from '../components/Stanje'
import ZamenskaSlika from '../components/ZamenskaSlika'
import { datum } from '../utils/datum'
import { JEDINICA_CENE, pocetnaCena } from '../utils/usluge'
import { useUcitavanje } from '../utils/useUcitavanje'
import { useValuta } from '../valuta/ValutaContext'

// "/nalog/usluge" (tab Moje usluge, samo ponuđač): sve usluge ponuđača sa statusom odobrenja.
export default function MojeUsluge() {
  const lista = useUcitavanje(mojeUsluge)
  // Promocije služe samo za oznaku u redu; ako se ne učitaju, lista usluga radi i bez njih.
  const promocije = useUcitavanje(mojePromocije).podaci ?? []
  const location = useLocation()
  // Poruka posle čuvanja forme (navigate sa state.poruka).
  const poruka = location.state?.poruka

  return (
    <section className="moje-usluge">
      <div className="moje-usluge-glava">
        <div>
          <h2>Moje usluge</h2>
          <p className="tiho mali">Nova usluga ide adminu na odobrenje. Izmene objavljene usluge su odmah javne.</p>
        </div>
        <Link className="dugme" to="/nalog/usluge/nova">+ Dodaj uslugu</Link>
      </div>

      {poruka && <p className="nalog-uspeh" role="status">✓ {poruka}</p>}

      {lista.status === 'ucitavanje' && <Ucitavanje />}
      {lista.status === 'greska' && <Greska greska={lista.greska} />}
      {lista.status === 'ok' && lista.podaci.length === 0 && (
        <div className="prazno-usluge">
          <p>Još nemate nijednu uslugu.</p>
          <Link className="dugme" to="/nalog/usluge/nova">Dodajte prvu uslugu</Link>
        </div>
      )}
      {lista.status === 'ok' && lista.podaci.length > 0 && (
        <ul className="lista-mojih-usluga">
          {lista.podaci.map((u) => (
            <RedUsluge key={u.slug} usluga={u} posleBrisanja={lista.osvezi}
              promocije={promocije.filter((p) => p.usluga.slug === u.slug && (p.status === 'AKTIVNA' || p.status === 'NA_CEKANJU'))} />
          ))}
        </ul>
      )}
    </section>
  )
}

function RedUsluge({ usluga: u, posleBrisanja, promocije }) {
  const kategorijaPoId = useKategorijePoId()
  const nazivGrada = useNazivGrada()
  const { formatCena } = useValuta()
  const [brisanje, setBrisanje] = useState({ radi: false, greska: null })
  const kategorija = kategorijaPoId(u.kategorija)
  const cena = u.cene.length ? pocetnaCena(u) : null

  async function obrisi() {
    if (!window.confirm(`Obrisati uslugu „${u.naziv}“? Brisanje se ne može poništiti.`)) return
    setBrisanje({ radi: true, greska: null })
    try {
      await obrisiUslugu(u.slug)
      ocistiKes(['/usluge', '/ponudjaci'])
      posleBrisanja()
    } catch (g) {
      setBrisanje({ radi: false, greska: g.message })
    }
  }

  return (
    <li className="red-usluge">
      <div className="red-usluge-slika">
        {u.slike.length > 0
          ? <img src={u.slike[0].url} alt="" loading="lazy" />
          : <ZamenskaSlika kategorija={kategorija} tekst={u.naziv} />}
      </div>
      <div className="red-usluge-telo">
        <div className="red-usluge-naslov">
          <strong>{u.naziv}</strong>
          <OznakaStatusa status={u.status} nazivi={NAZIV_STATUSA_USLUGE} />
        </div>
        <span className="tiho mali">
          {kategorija ? `${kategorija.ikona} ${kategorija.jednina}` : u.kategorija} · 📍 {nazivGrada(u.grad)}
          {cena && <> · od {formatCena(cena.iznos)} {JEDINICA_CENE[cena.po]}</>}
          {u.izmenjeno && <> · izmenjeno {datum(u.izmenjeno)}</>}
        </span>
        {u.status === 'NA_CEKANJU' && <p className="red-usluge-napomena tiho mali">Čeka odobrenje admina. Do tada nije javna.</p>}
        {u.status === 'ODBIJENA' && (
          <p className="red-usluge-napomena odbijena mali">
            <strong>Razlog odbijanja:</strong> {u.razlogOdbijanja} Ispravite uslugu i sačuvajte je, pa ide ponovo na odobrenje.
          </p>
        )}
        {promocije.map((p) => (
          <p key={p.id} className={`red-usluge-promocija mali${p.status === 'AKTIVNA' ? ' aktivna' : ''}`}>
            📣 {NAZIV_TIPA[p.tip]}: {p.status === 'AKTIVNA' ? `aktivna do ${datum(p.kraj)}` : `čeka uplatu (${p.poziv})`}
          </p>
        ))}
        {brisanje.greska && <p className="polje-greska">{brisanje.greska}</p>}
      </div>
      <div className="red-usluge-akcije">
        {u.status === 'ODOBRENA' && <Link className="dugme dugme-sporedno" to={`/usluga/${u.slug}`}>Pogledaj</Link>}
        {u.status === 'ODOBRENA' && <Link className="dugme dugme-sporedno" to={`/nalog/usluge/${u.slug}/promocija`}>📣 Promoviši</Link>}
        <Link className="dugme dugme-sporedno" to={`/nalog/usluge/${u.slug}`}>Izmeni</Link>
        <button className="dugme dugme-sporedno dugme-opasno" onClick={obrisi} disabled={brisanje.radi}>Obriši</button>
      </div>
    </li>
  )
}
