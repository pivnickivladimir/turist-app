import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGradovi, useUgovor } from '../api'
import { mojZahtev, NAJVECI_FAJL, posaljiZahtev } from '../api/zahtevPonudjaca'
import Polje from '../components/Polje'
import { Greska, Ucitavanje } from '../components/Stanje'
import { useNalog } from '../nalog/NalogContext'
import { datum } from '../utils/datum'

// "/postani-ponudjac": korisnik aplicira da postane davalac usluga; admin ga odobrava.
// Prikazuje formu, ili status poslatog zahteva, ili poruku da je već ponuđač.
export default function PostaniPonudjac() {
  const { korisnik, jePonudjac } = useNalog()
  const [zahtev, setZahtev] = useState({ status: 'ucitavanje' })

  useEffect(() => {
    let aktivan = true
    mojZahtev()
      .then((z) => aktivan && setZahtev({ status: 'ok', podaci: z }))
      .catch((g) => aktivan && setZahtev({ status: 'greska', greska: g }))
    return () => {
      aktivan = false
    }
  }, [])

  let sadrzaj
  if (jePonudjac) {
    sadrzaj = (
      <div className="kartica-forme siroka uplivavanje">
        <span className="nadnaslov">Davalac usluga</span>
        <h1>Već ste davalac usluga</h1>
        <p className="tiho">Vaš zahtev je odobren. Uskoro ćete ovde moći da dodajete svoje usluge.</p>
        <Link className="dugme" to={`/ponudjac/${korisnik.ponudjac}`}>Moj javni profil</Link>
      </div>
    )
  } else if (zahtev.status === 'ucitavanje') {
    sadrzaj = <Ucitavanje />
  } else if (zahtev.status === 'greska') {
    sadrzaj = <Greska greska={zahtev.greska} />
  } else if (zahtev.podaci?.status === 'NA_CEKANJU') {
    sadrzaj = <NaCekanju zahtev={zahtev.podaci} />
  } else {
    sadrzaj = <FormaZahteva odbijen={zahtev.podaci} onPoslato={(z) => setZahtev({ status: 'ok', podaci: z })} />
  }

  return <main className="sadrzaj stranica stranica-forme">{sadrzaj}</main>
}

function NaCekanju({ zahtev }) {
  return (
    <div className="kartica-forme siroka uplivavanje">
      <span className="nadnaslov">Zahtev je poslat</span>
      <h1>Čekamo odobrenje</h1>
      <p>
        Zahtev je poslat {datum(zahtev.poslato)} i čeka da ga administrator pregleda. Kad zahtev bude odobren, u meniju
        naloga dobićete mogućnost da dodajete svoje usluge.
      </p>
      <p className="tiho mali">
        Dokumenti se brišu čim administrator odobri ili odbije zahtev. Trajno se čuva samo zapis da ste prihvatili ugovor
        (verzija {zahtev.ugovorVerzija}, {datum(zahtev.ugovorPrihvacen, true)}).
      </p>
    </div>
  )
}

const POCETNO = {
  ime: '',
  grad: '',
  uloga: '',
  opis: '',
  jezici: 'srpski',
  pravnoLice: false,
  nazivFirme: '',
  pib: '',
  maticniBroj: '',
  uverenjeIzdato: '',
  ugovorPrihvacen: false,
}

const DOZVOLJENI = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png'

function FormaZahteva({ odbijen, onPoslato }) {
  const { korisnik, osvezi } = useNalog()
  const gradovi = useGradovi()
  const ugovor = useUgovor()
  const [podaci, setPodaci] = useState(() => ({ ...POCETNO, ime: korisnik.ime }))
  const [fajlovi, setFajlovi] = useState({ licnaKarta: null, uverenje: null, izvodApr: null })
  const [greska, setGreska] = useState(null)
  const [salje, setSalje] = useState(false)

  const promeni = (e) => {
    const { name, type, value, checked } = e.target
    setPodaci((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }))
  }
  const izaberiFajl = (e) => {
    const { name, files } = e.target
    setFajlovi((f) => ({ ...f, [name]: files[0] ?? null }))
  }

  // Greške sa backenda po polju; "jezici[0]" itd. prikazujemo uz polje "jezici".
  const polja = {}
  for (const [k, v] of Object.entries(greska?.polja ?? {})) {
    const kljuc = k.startsWith('jezici') ? 'jezici' : k
    polja[kljuc] ??= v
  }

  async function posalji(e) {
    e.preventDefault()
    // Prevelik fajl odbijamo odmah, bez slanja.
    const preveliki = Object.entries(fajlovi).filter(([, f]) => f && f.size > NAJVECI_FAJL)
    if (preveliki.length) {
      setGreska({ message: 'Fajl je prevelik.', polja: Object.fromEntries(preveliki.map(([k]) => [k, 'Najviše 10 MB.'])) })
      return
    }
    const pravno = podaci.pravnoLice
    const telo = {
      ime: podaci.ime,
      grad: podaci.grad,
      uloga: podaci.uloga.trim() || null,
      opis: podaci.opis,
      jezici: podaci.jezici.split(',').map((j) => j.trim()).filter(Boolean),
      pravnoLice: pravno,
      nazivFirme: pravno ? podaci.nazivFirme.trim() || null : null,
      pib: pravno ? podaci.pib.trim() || null : null,
      maticniBroj: pravno ? podaci.maticniBroj.trim() || null : null,
      uverenjeIzdato: podaci.uverenjeIzdato || null,
      ugovorVerzija: ugovor.podaci?.verzija ?? '',
      ugovorPrihvacen: podaci.ugovorPrihvacen,
    }
    // Backend prvo proverava polja, pa tek onda fajlove; da bi se sve greške videle odjednom,
    // fajlove koji nedostaju označavamo i ovde.
    const nedostaje = {}
    if (!fajlovi.licnaKarta) nedostaje.licnaKarta = 'Priložite ličnu kartu.'
    if (!fajlovi.uverenje) nedostaje.uverenje = 'Priložite uverenje o nekažnjavanju.'
    if (pravno && !fajlovi.izvodApr) nedostaje.izvodApr = 'Priložite izvod iz APR-a.'

    setSalje(true)
    setGreska(null)
    try {
      const z = await posaljiZahtev(telo, { ...fajlovi, izvodApr: pravno ? fajlovi.izvodApr : null })
      await osvezi().catch(() => {})
      onPoslato(z)
    } catch (g) {
      setGreska(g.status === 400 ? { message: g.message, polja: { ...nedostaje, ...g.polja } } : g)
      setSalje(false)
    }
  }

  // Najkasniji dozvoljen datum uverenja (računa se jednom, ne pri svakom prikazu).
  const [danas] = useState(() => new Date().toISOString().slice(0, 10))

  return (
    <form className="kartica-forme siroka uplivavanje" onSubmit={posalji} noValidate>
      <span className="nadnaslov">Davalac usluga</span>
      <h1>Postani davalac usluga</h1>
      <p className="tiho">
        Popunite podatke i priložite dokumente. Administrator pregleda zahtev, a posle odobrenja možete da dodajete svoje
        ture i aktivnosti: priroda, znamenitosti, sport i rekreacija. I dalje ostajete i turista.
      </p>

      {odbijen?.status === 'ODBIJEN' && (
        <div className="obavestenje obavestenje-greska" role="alert">
          <strong>Prethodni zahtev je odbijen.</strong>
          {odbijen.razlogOdbijanja && <span>Razlog: {odbijen.razlogOdbijanja}</span>}
          <span className="mali">Ispravite podatke i pošaljite nov zahtev.</span>
        </div>
      )}

      <fieldset className="grupa-forme">
        <legend>Javni profil</legend>
        <Polje oznaka="Ime za prikaz" name="ime" value={podaci.ime} onChange={promeni} greska={polja.ime}
          napomena="Tako će vas videti turisti, npr. „Marko J.“ ili „Ana i Dejan“." />
        <Polje kao="select" oznaka="Grad" name="grad" value={podaci.grad} onChange={promeni} greska={polja.grad}>
          <option value="">{gradovi.status === 'ok' ? 'Izaberite grad' : 'Učitavam gradove…'}</option>
          {gradovi.podaci?.map((g) => (
            <option key={g.slug} value={g.slug}>{g.naziv}</option>
          ))}
        </Polje>
        <Polje oznaka="Zanimanje (nije obavezno)" name="uloga" value={podaci.uloga} onChange={promeni} greska={polja.uloga}
          placeholder="npr. Licencirani turistički vodič" />
        <Polje kao="textarea" rows={4} oznaka="O vama" name="opis" value={podaci.opis} onChange={promeni} greska={polja.opis}
          placeholder="Ko ste, šta nudite, koliko dugo se bavite ovim…" />
        <Polje oznaka="Jezici" name="jezici" value={podaci.jezici} onChange={promeni} greska={polja.jezici}
          napomena="Odvojite zarezom, npr. srpski, engleski, nemački." />
      </fieldset>

      <fieldset className="grupa-forme">
        <legend>Fizičko ili pravno lice</legend>
        <div className="izbor" role="radiogroup">
          <label className={!podaci.pravnoLice ? 'izabrano' : ''}>
            <input type="radio" name="pravnoLice" checked={!podaci.pravnoLice}
              onChange={() => setPodaci((p) => ({ ...p, pravnoLice: false }))} />
            Fizičko lice
          </label>
          <label className={podaci.pravnoLice ? 'izabrano' : ''}>
            <input type="radio" name="pravnoLice" checked={podaci.pravnoLice}
              onChange={() => setPodaci((p) => ({ ...p, pravnoLice: true }))} />
            Pravno lice ili preduzetnik
          </label>
        </div>
        {podaci.pravnoLice && (
          <>
            <Polje oznaka="Naziv firme" name="nazivFirme" value={podaci.nazivFirme} onChange={promeni} greska={polja.nazivFirme} />
            <div className="dva-polja">
              <Polje oznaka="PIB" name="pib" inputMode="numeric" maxLength={9} value={podaci.pib} onChange={promeni} greska={polja.pib} />
              <Polje oznaka="Matični broj" name="maticniBroj" inputMode="numeric" maxLength={8} value={podaci.maticniBroj}
                onChange={promeni} greska={polja.maticniBroj} />
            </div>
          </>
        )}
      </fieldset>

      <fieldset className="grupa-forme">
        <legend>Dokumenti</legend>
        <p className="tiho mali">
          PDF, JPG ili PNG, najviše 10 MB po fajlu. Dokumente vidi samo administrator i brišu se čim odluči o zahtevu.
        </p>
        <Polje type="file" accept={DOZVOLJENI} oznaka="Lična karta" name="licnaKarta" onChange={izaberiFajl} greska={polja.licnaKarta} />
        <Polje type="file" accept={DOZVOLJENI} oznaka="Uverenje o nekažnjavanju" name="uverenje" onChange={izaberiFajl}
          greska={polja.uverenje} />
        <Polje type="date" max={danas} oznaka="Datum izdavanja uverenja" name="uverenjeIzdato" value={podaci.uverenjeIzdato}
          onChange={promeni} greska={polja.uverenjeIzdato} napomena="Uverenje ne sme biti starije od 6 meseci." />
        {podaci.pravnoLice && (
          <Polje type="file" accept={DOZVOLJENI} oznaka="Izvod iz APR-a" name="izvodApr" onChange={izaberiFajl}
            greska={polja.izvodApr} napomena="Rešenje ili izvod o registraciji firme." />
        )}
      </fieldset>

      <fieldset className="grupa-forme">
        <legend>Ugovor</legend>
        {ugovor.status === 'ok' ? (
          <div className="ugovor-tekst" tabIndex={0} aria-label="Tekst ugovora">
            <strong>{ugovor.podaci.naslov}</strong>
            {ugovor.podaci.pasusi.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        ) : ugovor.status === 'greska' ? (
          <Greska greska={ugovor.greska} />
        ) : (
          <Ucitavanje />
        )}
        <label className={`potvrda${polja.ugovorPrihvacen ? ' ima-gresku' : ''}`}>
          <input type="checkbox" name="ugovorPrihvacen" checked={podaci.ugovorPrihvacen} onChange={promeni} />
          <span>
            Pročitao/la sam i prihvatam ugovor
            {ugovor.podaci ? ` (verzija ${ugovor.podaci.verzija})` : ''}. Razumem da za lažne ili obmanjujuće usluge
            pravno odgovaram.
          </span>
        </label>
        {polja.ugovorPrihvacen && <span className="polje-greska">{polja.ugovorPrihvacen}</span>}
      </fieldset>

      {greska && (
        <p className="forma-greska" role="alert">
          {Object.keys(polja).length ? 'Proverite označena polja.' : greska.message}
        </p>
      )}

      <button className="dugme dugme-puno" type="submit" disabled={salje || ugovor.status !== 'ok'}>
        {salje ? 'Šaljem…' : 'Pošalji zahtev'}
      </button>
    </form>
  )
}
