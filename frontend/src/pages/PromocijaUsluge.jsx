import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useNazivGrada } from '../api'
import {
  NAZIV_STATUSA_PROMOCIJE, NAZIV_TIPA, OPIS_TIPA, otkaziPromociju, ponudaPromocije, zatraziPromociju,
} from '../api/promocije'
import OznakaStatusa from '../components/OznakaStatusa'
import { Greska, Ucitavanje } from '../components/Stanje'
import { datum } from '../utils/datum'
import { useUcitavanje } from '../utils/useUcitavanje'

const dinari = (n) => `${n.toLocaleString('sr-Latn-RS')} RSD`

// "/nalog/usluge/:slug/promocija" (samo ponuđač): cenik, zahtev za promociju i dosadašnje promocije usluge.
// Faza 1: ponuđač uplaćuje ručno sa pozivom na broj, a admin posle uplate uključuje promociju.
export default function PromocijaUsluge() {
  const { slug } = useParams()
  const ucitaj = useCallback(() => ponudaPromocije(slug), [slug])
  const ponuda = useUcitavanje(ucitaj)
  const nazivGrada = useNazivGrada()
  const [izbor, setIzbor] = useState(null)
  const [stanje, setStanje] = useState({ salje: false, greska: null, poslata: null })

  if (ponuda.status === 'ucitavanje') return <Ucitavanje />
  if (ponuda.status === 'greska') return <Greska greska={ponuda.greska} />

  const { usluga, opcije, promocije } = ponuda.podaci
  const grad = nazivGrada(usluga.grad)
  // Vrsta za koju već postoji zahtev na čekanju ili aktivna promocija ne može ponovo da se izabere.
  const zauzeto = new Set(promocije.filter((p) => p.status === 'NA_CEKANJU' || p.status === 'AKTIVNA').map((p) => p.tip))

  async function posalji() {
    setStanje({ salje: true, greska: null, poslata: null })
    try {
      const p = await zatraziPromociju({ usluga: slug, tip: izbor.tip, dana: izbor.dana })
      setIzbor(null)
      setStanje({ salje: false, greska: null, poslata: p })
      ponuda.osvezi()
    } catch (g) {
      setStanje({ salje: false, greska: g, poslata: null })
    }
  }

  return (
    <section className="promocija-usluge">
      <Link className="nazad" to="/nalog/usluge">← Moje usluge</Link>
      <div className="moje-usluge-glava">
        <div>
          <h2>Promocija: {usluga.naziv}</h2>
          <p className="tiho mali">
            Istaknite uslugu u gradu {grad}. Promocija počinje kad admin potvrdi uplatu i traje 7 ili 30 dana.
          </p>
        </div>
      </div>

      {stanje.poslata && <UputstvoZaUplatu p={stanje.poslata} />}

      <div className="cenik">
        {['lista', 'grad'].map((tip) => {
          const stavke = opcije.filter((o) => o.tip === tip)
          const { mesta, slobodno } = stavke[0]
          return (
            <div key={tip} className={`cenik-tip${zauzeto.has(tip) ? ' zauzet' : ''}`}>
              <h3>{NAZIV_TIPA[tip]}</h3>
              <p className="tiho mali">{OPIS_TIPA[tip]}</p>
              <p className={`cenik-mesta mali${slobodno === 0 ? ' popunjeno' : ''}`}>
                {slobodno === 0
                  ? `Sva mesta su sada zauzeta (${mesta}). Možete poslati zahtev; admin uključuje kad se mesto oslobodi.`
                  : `Slobodno mesta: ${slobodno} od ${mesta}${tip === 'lista' ? ' u vašoj kategoriji' : ''}.`}
              </p>
              <div className="cenik-opcije">
                {stavke.map((o) => {
                  const izabrana = izbor?.tip === o.tip && izbor?.dana === o.dana
                  return (
                    <button key={o.dana} type="button" className={`cenik-opcija${izabrana ? ' izabrana' : ''}`}
                      onClick={() => setIzbor(o)} disabled={zauzeto.has(tip)} aria-pressed={izabrana}>
                      <span>{o.dana} dana</span>
                      <strong>{dinari(o.cena)}</strong>
                    </button>
                  )
                })}
              </div>
              {zauzeto.has(tip) && <p className="tiho mali">Ova usluga već ima zahtev ili aktivnu promociju ove vrste.</p>}
            </div>
          )
        })}
      </div>

      <div className="promocija-dno">
        {stanje.greska && <p className="forma-greska" role="alert">{stanje.greska.polja?.tip ?? stanje.greska.message}</p>}
        <button className="dugme" type="button" onClick={posalji} disabled={!izbor || stanje.salje}>
          {stanje.salje ? 'Slanje…' : izbor ? `Pošalji zahtev: ${NAZIV_TIPA[izbor.tip]}, ${izbor.dana} dana, ${dinari(izbor.cena)}` : 'Izaberite promociju'}
        </button>
      </div>

      {promocije.length > 0 && (
        <>
          <h3 className="promocije-naslov">Promocije ove usluge</h3>
          <ul className="lista-promocija">
            {promocije.map((p) => <RedPromocije key={p.id} p={p} posle={ponuda.osvezi} />)}
          </ul>
        </>
      )}
    </section>
  )
}

function UputstvoZaUplatu({ p }) {
  return (
    <div className="uputstvo-uplate uplivavanje" role="status">
      <strong>✓ Zahtev je poslat.</strong> Uplatite <strong>{dinari(p.cena)}</strong> i u svrhu ili pozivu na broj
      navedite <code>{p.poziv}</code>. Admin uključuje promociju kad uplata stigne. Podatke za uplatu daje administrator.
    </div>
  )
}

function RedPromocije({ p, posle }) {
  const [stanje, setStanje] = useState({ radi: false, greska: null })
  async function otkazi() {
    if (!window.confirm('Otkazati zahtev za promociju?')) return
    setStanje({ radi: true, greska: null })
    try {
      await otkaziPromociju(p.id)
      posle()
    } catch (g) {
      setStanje({ radi: false, greska: g })
    }
  }
  return (
    <li className="red-promocije">
      <span className="red-promocije-glavno">
        <strong>{NAZIV_TIPA[p.tip]}, {p.dana} dana</strong>
        <span className="tiho mali">
          {dinari(p.cena)} · poziv na broj <code>{p.poziv}</code> · zahtev {datum(p.poslato)}
          {p.pocetak && <> · važi {datum(p.pocetak)} – {datum(p.kraj)}</>}
        </span>
        {p.razlogOdbijanja && <span className="red-usluge-napomena odbijena mali">Razlog: {p.razlogOdbijanja}</span>}
        {stanje.greska && <span className="polje-greska">{stanje.greska.message}</span>}
      </span>
      <span className="red-promocije-desno">
        <OznakaStatusa status={p.status} nazivi={NAZIV_STATUSA_PROMOCIJE} />
        {p.status === 'NA_CEKANJU' && (
          <button className="dugme dugme-sporedno dugme-opasno" onClick={otkazi} disabled={stanje.radi}>Otkaži</button>
        )}
      </span>
    </li>
  )
}
