import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useKategorijePoId, useNazivGrada } from '../api'
import {
  mojeRezervacije, odbijRezervaciju, otkaziRezervaciju, platiRezervaciju, prihvatiRezervaciju,
  rezervacijeGostiju, STATUS_ZA_PONUDJACA, STATUS_ZA_TURISTU,
} from '../api/rezervacije'
import Avatar from '../components/Avatar'
import OznakaStatusa from '../components/OznakaStatusa'
import Polje from '../components/Polje'
import { Greska, Ucitavanje } from '../components/Stanje'
import ZamenskaSlika from '../components/ZamenskaSlika'
import { useNalog } from '../nalog/NalogContext'
import { datum } from '../utils/datum'
import { JEDINICA_CENE } from '../utils/usluge'
import { useUcitavanje } from '../utils/useUcitavanje'
import { useValuta } from '../valuta/ValutaContext'

const osoba = (n) => `${n} ${n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'osobe' : 'osoba'}`

// "/nalog/rezervacije" (tab Rezervacije): rezervacije turiste, otkazivanje i plaćanje.
export function MojeRezervacije() {
  const lista = useUcitavanje(mojeRezervacije)
  const [izmene, setIzmene] = useState({})
  const [placanje, setPlacanje] = useState(null)

  if (lista.status === 'ucitavanje') return <Ucitavanje />
  if (lista.status === 'greska') return <Greska greska={lista.greska} />

  // Odgovor posle akcije zamenjuje red u listi (bez ponovnog učitavanja).
  const rezervacije = lista.podaci.map((r) => izmene[r.id] ?? r)
  const zameni = (r) => setIzmene((m) => ({ ...m, [r.id]: r }))

  return (
    <section>
      <div className="moje-usluge-glava">
        <div>
          <h2>Moje rezervacije</h2>
          <p className="tiho mali">Pošaljete zahtev sa stranice usluge, ponuđač ga prihvati, a onda platite karticom.</p>
        </div>
      </div>
      {rezervacije.length === 0 ? (
        <div className="prazno-usluge">
          <p>Još nemate rezervacija. Izaberite uslugu i pošaljite zahtev sa njene stranice.</p>
          <Link className="dugme" to="/">Pogledaj usluge</Link>
        </div>
      ) : (
        <ul className="lista-mojih-usluga">
          {rezervacije.map((r) => (
            <RedRezervacije key={r.id} r={r} nazivi={STATUS_ZA_TURISTU}>
              <AkcijeTuriste r={r} zameni={zameni} plati={() => setPlacanje(r)} />
            </RedRezervacije>
          ))}
        </ul>
      )}
      {placanje && (
        <DemoPlacanje r={placanje} zatvori={() => setPlacanje(null)}
          placeno={(r) => { zameni(r); setPlacanje(null) }} />
      )}
    </section>
  )
}

// "/nalog/rezervacije-gostiju" (tab, samo ponuđač): zahtevi za njegove usluge, prihvatanje i odbijanje.
export function RezervacijeGostiju() {
  const lista = useUcitavanje(rezervacijeGostiju)
  const [izmene, setIzmene] = useState({})

  if (lista.status === 'ucitavanje') return <Ucitavanje />
  if (lista.status === 'greska') return <Greska greska={lista.greska} />

  const rezervacije = lista.podaci.map((r) => izmene[r.id] ?? r)
  const zameni = (r) => setIzmene((m) => ({ ...m, [r.id]: r }))
  const novih = rezervacije.filter((r) => r.status === 'NA_CEKANJU').length

  return (
    <section>
      <div className="moje-usluge-glava">
        <div>
          <h2>Rezervacije gostiju</h2>
          <p className="tiho mali">
            {novih > 0 ? `Novih zahteva: ${novih}. ` : ''}Kad prihvatite zahtev, gost plaća karticom i rezervacija je potvrđena.
          </p>
        </div>
      </div>
      {rezervacije.length === 0 ? (
        <div className="prazno-usluge"><p>Još nema zahteva za vaše usluge.</p></div>
      ) : (
        <ul className="lista-mojih-usluga">
          {rezervacije.map((r) => (
            <RedRezervacije key={r.id} r={r} nazivi={STATUS_ZA_PONUDJACA} zaPonudjaca>
              <AkcijePonudjaca r={r} zameni={zameni} />
            </RedRezervacije>
          ))}
        </ul>
      )}
    </section>
  )
}

function RedRezervacije({ r, nazivi, zaPonudjaca = false, children }) {
  const kategorijaPoId = useKategorijePoId()
  const nazivGrada = useNazivGrada()
  const { formatCena } = useValuta()
  const kategorija = r.usluga.kategorija ? kategorijaPoId(r.usluga.kategorija) : null

  return (
    <li className="red-usluge red-rezervacije">
      <div className="red-usluge-slika">
        {r.usluga.slika
          ? <img src={r.usluga.slika.url} alt="" loading="lazy" />
          : <ZamenskaSlika kategorija={kategorija} tekst={r.usluga.naziv} />}
      </div>
      <div className="red-usluge-telo">
        <div className="red-usluge-naslov">
          {r.usluga.slug ? <Link to={`/usluga/${r.usluga.slug}`}><strong>{r.usluga.naziv}</strong></Link> : <strong>{r.usluga.naziv}</strong>}
          <OznakaStatusa status={r.status} nazivi={nazivi} />
        </div>
        <span className="rezervacija-podaci">
          📅 <strong>{datum(r.datum)}</strong> · 👥 {osoba(r.brojOsoba)}
          {r.usluga.grad && <> · 📍 {nazivGrada(r.usluga.grad)}</>}
        </span>
        <span className="tiho mali">
          {r.stepen}: {formatCena(r.cenaStepena)} {JEDINICA_CENE[r.po]} · ukupno <strong className="rezervacija-iznos">{formatCena(r.ukupno)}</strong>
          {!r.usluga.slug && <> · usluga je obrisana</>}
        </span>
        {zaPonudjaca ? (
          <span className="rezervacija-gost mali">
            <Avatar ime={r.turista.ime} velicina={22} /> <strong>{r.turista.ime}</strong>
            <a href={`mailto:${r.turista.email}`}>{r.turista.email}</a>
            {r.turista.telefon && <a href={`tel:${r.turista.telefon.replace(/[^+\d]/g, '')}`}>{r.turista.telefon}</a>}
          </span>
        ) : (
          <span className="tiho mali">Ponuđač: {r.ponudjac.ime} · poslato {datum(r.poslato, true)}</span>
        )}
        {r.napomena && <p className="rezervacija-napomena mali">„{r.napomena}“</p>}
        {r.status === 'ODBIJENA' && r.razlogOdbijanja && (
          <p className="red-usluge-napomena odbijena mali"><strong>Razlog odbijanja:</strong> {r.razlogOdbijanja}</p>
        )}
        {r.status === 'PLACENA' && (
          <p className="red-usluge-napomena placena mali">
            ✓ Plaćeno {datum(r.placeno, true)} · broj plaćanja {r.placanjeRef}
          </p>
        )}
      </div>
      <div className="red-usluge-akcije">{children}</div>
    </li>
  )
}

// Akcija sa stanjem slanja i greškom; posle uspeha odgovor zamenjuje red.
function useAkcija(zameni) {
  const [stanje, setStanje] = useState({ radi: false, greska: null })
  async function pokreni(poziv) {
    setStanje({ radi: true, greska: null })
    try {
      zameni(await poziv())
      setStanje({ radi: false, greska: null })
    } catch (g) {
      setStanje({ radi: false, greska: g })
    }
  }
  return [stanje, pokreni]
}

function AkcijeTuriste({ r, zameni, plati }) {
  const [stanje, pokreni] = useAkcija(zameni)
  const mozeOtkaz = r.status === 'NA_CEKANJU' || r.status === 'PRIHVACENA'
  function otkazi() {
    if (window.confirm(`Otkazati rezervaciju „${r.usluga.naziv}“ za ${datum(r.datum)}?`)) {
      pokreni(() => otkaziRezervaciju(r.id))
    }
  }
  return (
    <>
      {r.status === 'PRIHVACENA' && <button className="dugme" onClick={plati}>Plati karticom</button>}
      {mozeOtkaz && (
        <button className="dugme dugme-sporedno dugme-opasno" onClick={otkazi} disabled={stanje.radi}>Otkaži</button>
      )}
      {stanje.greska && <p className="polje-greska">{stanje.greska.message}</p>}
    </>
  )
}

function AkcijePonudjaca({ r, zameni }) {
  const [stanje, pokreni] = useAkcija(zameni)
  const [odbijanje, setOdbijanje] = useState(false)
  const [razlog, setRazlog] = useState('')
  if (r.status !== 'NA_CEKANJU') return null

  if (odbijanje) {
    return (
      <form className="odbijanje-rezervacije" onSubmit={(e) => { e.preventDefault(); pokreni(() => odbijRezervaciju(r.id, razlog)) }}>
        <Polje kao="textarea" rows={2} oznaka="Razlog odbijanja (vidi ga gost)" name={`razlog-${r.id}`} value={razlog}
          maxLength={500} onChange={(e) => setRazlog(e.target.value)} greska={stanje.greska?.polja?.razlog} />
        <div className="red-usluge-akcije">
          <button className="dugme dugme-sporedno" type="button" onClick={() => setOdbijanje(false)}>Nazad</button>
          <button className="dugme dugme-sporedno dugme-opasno" type="submit" disabled={stanje.radi}>Odbij zahtev</button>
        </div>
        {stanje.greska && !stanje.greska.polja?.razlog && <p className="polje-greska">{stanje.greska.message}</p>}
      </form>
    )
  }
  return (
    <>
      <button className="dugme" onClick={() => pokreni(() => prihvatiRezervaciju(r.id))} disabled={stanje.radi}>Prihvati</button>
      <button className="dugme dugme-sporedno dugme-opasno" onClick={() => setOdbijanje(true)} disabled={stanje.radi}>Odbij</button>
      {stanje.greska && <p className="polje-greska">{stanje.greska.message}</p>}
    </>
  )
}

// DEMO plaćanje: forma je unapred popunjena i prima bilo šta (i prazna polja). Podaci kartice se ne šalju
// nigde; backend dobija samo "plati" za rezervaciju. Kad se izabere platni servis, ovde dolazi njegova forma.
function DemoPlacanje({ r, zatvori, placeno }) {
  const { korisnik } = useNalog()
  const { formatCena, valuta } = useValuta()
  const [kartica, setKartica] = useState({
    ime: `${korisnik.ime} ${korisnik.prezime ?? ''}`.trim(),
    broj: '4242 4242 4242 4242',
    istice: '12/30',
    cvc: '123',
  })
  const [stanje, setStanje] = useState({ radi: false, greska: null })
  const promeni = (e) => setKartica((k) => ({ ...k, [e.target.name]: e.target.value }))

  async function plati(e) {
    e.preventDefault()
    setStanje({ radi: true, greska: null })
    try {
      // Kratka pauza da izgleda kao obrada kod banke.
      await new Promise((res) => setTimeout(res, 900))
      placeno(await platiRezervaciju(r.id))
    } catch (g) {
      setStanje({ radi: false, greska: g })
    }
  }

  return createPortal(
    <div className="modal-pozadina" onClick={(e) => e.target === e.currentTarget && !stanje.radi && zatvori()}>
      <form className="modal demo-placanje uplivavanje" onSubmit={plati} role="dialog" aria-modal="true" aria-labelledby="placanje-naslov">
        <h2 id="placanje-naslov">Plaćanje karticom</h2>
        <p className="tiho mali">{r.usluga.naziv} · {datum(r.datum)} · {osoba(r.brojOsoba)}</p>
        <p className="demo-oznaka">
          <strong>Demo plaćanje.</strong> Kartica je već popunjena i prima bilo šta. Novac se ne naplaćuje, a podaci
          kartice se ne šalju na server.
        </p>
        <div className="kartica-pregled" aria-hidden="true">
          <span className="kartica-cip" />
          <span className="kartica-broj">{kartica.broj || '•••• •••• •••• ••••'}</span>
          <span className="kartica-dno"><span>{kartica.ime || 'IME NA KARTICI'}</span><span>{kartica.istice || 'MM/GG'}</span></span>
        </div>
        <Polje oznaka="Ime na kartici" name="ime" value={kartica.ime} onChange={promeni} autoComplete="off" />
        <Polje oznaka="Broj kartice" name="broj" value={kartica.broj} onChange={promeni} inputMode="numeric" autoComplete="off" />
        <div className="polja-red">
          <Polje oznaka="Ističe" name="istice" value={kartica.istice} onChange={promeni} autoComplete="off" />
          <Polje oznaka="CVC" name="cvc" value={kartica.cvc} onChange={promeni} inputMode="numeric" autoComplete="off" />
        </div>
        {stanje.greska && <p className="forma-greska" role="alert">{stanje.greska.message}</p>}
        <div className="modal-dno">
          <button className="dugme dugme-sporedno" type="button" onClick={zatvori} disabled={stanje.radi}>Odustani</button>
          <button className="dugme" type="submit" disabled={stanje.radi}>
            {stanje.radi ? 'Obrada plaćanja…' : `Plati ${formatCena(r.ukupno)}`}
          </button>
        </div>
        {valuta !== 'RSD' && <p className="tiho mali">Naplata je u dinarima: {r.ukupno.toLocaleString('sr-Latn-RS')} RSD.</p>}
      </form>
    </div>,
    document.body,
  )
}
