import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useGradovi } from '../api'
import { ocistiKes } from '../api/klijent'
import {
  adminDokument,
  adminZahtev,
  adminZahtevi,
  NAZIV_DOKUMENTA,
  NAZIV_STATUSA,
  odbijZahtev,
  odobriZahtev,
} from '../api/zahtevPonudjaca'
import Polje from '../components/Polje'
import { Greska, Ucitavanje } from '../components/Stanje'
import { datum } from '../utils/datum'

// Učitava podatke funkcijom `ucitaj` i vraća { status, podaci, greska, osvezi }.
function useUcitavanje(ucitaj) {
  const [stanje, setStanje] = useState({ status: 'ucitavanje' })
  const [krug, setKrug] = useState(0)
  useEffect(() => {
    let aktivan = true
    ucitaj()
      .then((podaci) => aktivan && setStanje({ status: 'ok', podaci }))
      .catch((greska) => aktivan && setStanje({ status: 'greska', greska }))
    return () => {
      aktivan = false
    }
  }, [ucitaj, krug])
  const osvezi = useCallback(() => setKrug((k) => k + 1), [])
  return { ...stanje, osvezi }
}

// Slug grada -> naziv (za prikaz).
function useNazivGrada() {
  const gradovi = useGradovi()
  return (slug) => gradovi.podaci?.find((g) => g.slug === slug)?.naziv ?? slug
}

const FILTERI = [
  ['NA_CEKANJU', 'Na čekanju'],
  ['ODOBREN', 'Odobreni'],
  ['ODBIJEN', 'Odbijeni'],
  ['', 'Svi'],
]

// "/admin/zahtevi": lista zahteva po statusu.
export function AdminZahtevi() {
  const [parametri, setParametri] = useSearchParams()
  // Bez parametra: na čekanju; ?status=svi: svi; inače dati status.
  const sirov = parametri.get('status')
  const filter = sirov === null ? 'NA_CEKANJU' : sirov === 'svi' ? '' : sirov
  const ucitaj = useCallback(() => adminZahtevi(filter), [filter])
  const lista = useUcitavanje(ucitaj)
  const nazivGrada = useNazivGrada()

  return (
    <main className="sadrzaj stranica admin">
      <span className="nadnaslov">Administracija</span>
      <h1>Zahtevi za davaoce usluga</h1>
      <div className="tabovi admin-filteri" role="tablist">
        {FILTERI.map(([vrednost, naziv]) => (
          <button key={naziv} role="tab" aria-selected={filter === vrednost}
            className={`tab${filter === vrednost ? ' aktivan' : ''}`}
            onClick={() => setParametri(vrednost === 'NA_CEKANJU' ? {} : { status: vrednost || 'svi' })}>
            {naziv}
          </button>
        ))}
      </div>

      {lista.status === 'ucitavanje' && <Ucitavanje />}
      {lista.status === 'greska' && <Greska greska={lista.greska} />}
      {lista.status === 'ok' && lista.podaci.length === 0 && <p className="prazno tiho">Nema zahteva.</p>}
      {lista.status === 'ok' && lista.podaci.length > 0 && (
        <ul className="admin-lista">
          {lista.podaci.map((z) => (
            <li key={z.id}>
              <Link to={`/admin/zahtevi/${z.id}`} className="admin-red">
                <span className="admin-red-glavno">
                  <strong>{z.ime}</strong>
                  <span className="tiho mali">
                    {z.korisnik.email} · {nazivGrada(z.grad)} · {z.pravnoLice ? 'pravno lice' : 'fizičko lice'}
                  </span>
                </span>
                <span className="admin-red-desno">
                  <OznakaStatusa status={z.status} />
                  <span className="tiho mali">{datum(z.poslato)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

function OznakaStatusa({ status }) {
  return <span className={`oznaka-statusa status-${status.toLowerCase()}`}>{NAZIV_STATUSA[status] ?? status}</span>
}

// "/admin/zahtevi/:id": podaci, dokumenti i odluka.
export function AdminZahtev() {
  const { id } = useParams()
  const ucitaj = useCallback(() => adminZahtev(id), [id])
  const zahtev = useUcitavanje(ucitaj)
  const nazivGrada = useNazivGrada()
  const [razlog, setRazlog] = useState('')
  const [odluka, setOdluka] = useState({ salje: false, greska: null })

  async function odluci(akcija) {
    setOdluka({ salje: true, greska: null })
    try {
      await akcija()
      ocistiKes(['/ponudjaci', '/usluge']) // novi ponuđač treba da se vidi u javnim stranicama
      setRazlog('')
      setOdluka({ salje: false, greska: null })
      zahtev.osvezi()
    } catch (g) {
      setOdluka({ salje: false, greska: g })
    }
  }

  const odobri = () => {
    if (window.confirm('Odobriti zahtev? Korisnik postaje davalac usluga, a dokumenti se trajno brišu.')) {
      odluci(() => odobriZahtev(id))
    }
  }
  const odbij = (e) => {
    e.preventDefault()
    odluci(() => odbijZahtev(id, razlog))
  }

  if (zahtev.status === 'ucitavanje') return <main className="sadrzaj stranica admin"><Ucitavanje /></main>
  if (zahtev.status === 'greska') {
    return <main className="sadrzaj stranica admin"><Greska greska={zahtev.greska} nijePronadjeno="Zahtev nije pronađen." /></main>
  }

  const z = zahtev.podaci
  const naCekanju = z.status === 'NA_CEKANJU'

  return (
    <main className="sadrzaj stranica admin">
      <Link className="izvor" to="/admin/zahtevi">← Svi zahtevi</Link>
      <div className="admin-naslov">
        <h1>{z.ime}</h1>
        <OznakaStatusa status={z.status} />
      </div>

      <div className="admin-mreza">
        <section className="admin-kartica">
          <h2>Podaci za profil</h2>
          <dl className="podaci">
            <dt>Nalog</dt><dd>{z.korisnik.ime} ({z.korisnik.email})</dd>
            <dt>Grad</dt><dd>{nazivGrada(z.grad)}</dd>
            <dt>Zanimanje</dt><dd>{z.uloga || '—'}</dd>
            <dt>Jezici</dt><dd>{z.jezici.join(', ')}</dd>
            <dt>O sebi</dt><dd className="opis-zahteva">{z.opis}</dd>
          </dl>
        </section>

        <section className="admin-kartica">
          <h2>{z.pravnoLice ? 'Pravno lice' : 'Fizičko lice'}</h2>
          <dl className="podaci">
            {z.pravnoLice && (
              <>
                <dt>Firma</dt><dd>{z.nazivFirme}</dd>
                <dt>PIB</dt><dd>{z.pib}</dd>
                <dt>Matični broj</dt><dd>{z.maticniBroj}</dd>
              </>
            )}
            <dt>Uverenje izdato</dt><dd>{datum(z.uverenjeIzdato)}</dd>
            <dt>Ugovor</dt><dd>verzija {z.ugovorVerzija}, prihvaćen {datum(z.ugovorPrihvacen, true)}</dd>
            <dt>Poslato</dt><dd>{datum(z.poslato, true)}</dd>
            {z.odluceno && (<><dt>Odlučeno</dt><dd>{datum(z.odluceno, true)}</dd></>)}
            {z.razlogOdbijanja && (<><dt>Razlog odbijanja</dt><dd>{z.razlogOdbijanja}</dd></>)}
          </dl>
        </section>

        <section className="admin-kartica">
          <h2>Dokumenti</h2>
          {z.dokumenti.length === 0 ? (
            <p className="tiho mali">
              {naCekanju ? 'Nema dokumenata.' : 'Dokumenti su obrisani posle odluke.'}
            </p>
          ) : (
            <ul className="dokumenti">
              {z.dokumenti.map((d) => (
                <li key={d.id}>
                  <span>
                    <strong>{NAZIV_DOKUMENTA[d.tip] ?? d.tip}</strong>
                    <span className="tiho mali">{d.naziv} · {Math.max(1, Math.round(d.velicina / 1024))} KB</span>
                  </span>
                  <DugmeDokument zahtevId={z.id} dokument={d} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {naCekanju && (
        <section className="admin-kartica admin-odluka">
          <h2>Odluka</h2>
          <p className="tiho mali">Posle odluke dokumenti se trajno brišu. Odluka se ne može promeniti.</p>
          <button className="dugme" onClick={odobri} disabled={odluka.salje}>Odobri zahtev</button>
          <form onSubmit={odbij} className="odbijanje">
            <Polje kao="textarea" rows={2} oznaka="Razlog odbijanja" name="razlog" value={razlog}
              onChange={(e) => setRazlog(e.target.value)} greska={odluka.greska?.polja?.razlog}
              napomena="Korisnik vidi ovaj razlog i može da pošalje nov zahtev." />
            <button className="dugme dugme-sporedno" type="submit" disabled={odluka.salje}>Odbij zahtev</button>
          </form>
          {odluka.greska && !odluka.greska.polja?.razlog && (
            <p className="forma-greska" role="alert">{odluka.greska.message}</p>
          )}
        </section>
      )}
    </main>
  )
}

// Otvara dokument u novoj kartici. Fajl se preuzima sa tokenom (nije javni link), pa se prikazuje kao blob.
function DugmeDokument({ zahtevId, dokument }) {
  const [greska, setGreska] = useState(null)
  async function otvori() {
    setGreska(null)
    // Prozor otvaramo odmah (u kliku), da ga pretraživač ne blokira kao iskačući prozor.
    const prozor = window.open('', '_blank')
    try {
      const blob = await adminDokument(zahtevId, dokument.id)
      const url = URL.createObjectURL(blob)
      if (prozor) {
        prozor.location.href = url
      } else {
        // Pretraživač je blokirao novi prozor: dokument preuzimamo kao fajl, a admin ostaje na stranici.
        const a = document.createElement('a')
        a.href = url
        a.download = dokument.naziv
        a.click()
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (g) {
      prozor?.close()
      setGreska(g.message)
    }
  }
  return (
    <span className="dokument-akcija">
      <button className="dugme dugme-sporedno" onClick={otvori}>Otvori</button>
      {greska && <span className="polje-greska">{greska}</span>}
    </span>
  )
}
