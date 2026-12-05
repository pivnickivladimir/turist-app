import { useCallback, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useKategorijePoId, useNazivGrada } from '../api'
import { ocistiKes } from '../api/klijent'
import { adminUsluga, adminUsluge, NAZIV_STATUSA_USLUGE, odbijUslugu, odobriUslugu } from '../api/usluge'
import OznakaStatusa from '../components/OznakaStatusa'
import Polje from '../components/Polje'
import { Greska, Ucitavanje } from '../components/Stanje'
import { datum } from '../utils/datum'
import { formatTrajanje, JEDINICA_CENE } from '../utils/usluge'
import { useUcitavanje } from '../utils/useUcitavanje'

const FILTERI = [
  ['NA_CEKANJU', 'Na čekanju'],
  ['ODOBRENA', 'Objavljene'],
  ['ODBIJENA', 'Odbijene'],
  ['', 'Sve'],
]

const Status = ({ status }) => <OznakaStatusa status={status} nazivi={NAZIV_STATUSA_USLUGE} />

// "/admin/usluge": usluge po statusu; na čekanju je red čekanja (najstarija izmena prva).
export function AdminUsluge() {
  const [parametri, setParametri] = useSearchParams()
  const sirov = parametri.get('status')
  const filter = sirov === null ? 'NA_CEKANJU' : sirov === 'sve' ? '' : sirov
  const ucitaj = useCallback(() => adminUsluge(filter), [filter])
  const lista = useUcitavanje(ucitaj)
  const nazivGrada = useNazivGrada()
  const kategorijaPoId = useKategorijePoId()

  return (
    <main className="sadrzaj stranica admin">
      <span className="nadnaslov">Administracija</span>
      <h1>Usluge na odobrenju</h1>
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
      {lista.status === 'ok' && lista.podaci.length === 0 && <p className="prazno tiho">Nema usluga.</p>}
      {lista.status === 'ok' && lista.podaci.length > 0 && (
        <ul className="admin-lista">
          {lista.podaci.map((u) => {
            const k = kategorijaPoId(u.kategorija)
            return (
              <li key={u.slug}>
                <Link to={`/admin/usluge/${u.slug}`} className="admin-red">
                  <span className="admin-red-glavno">
                    <strong>{u.naziv}</strong>
                    <span className="tiho mali">
                      {u.ponudjac.ime} · {k ? `${k.ikona} ${k.jednina}` : u.kategorija} · {nazivGrada(u.grad)}
                    </span>
                  </span>
                  <span className="admin-red-desno">
                    <Status status={u.status} />
                    <span className="tiho mali">{datum(u.izmenjeno)}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}

// "/admin/usluge/:slug": cela usluga onako kako će je videti posetioci, i odluka.
export function AdminUsluga() {
  const { slug } = useParams()
  const ucitaj = useCallback(() => adminUsluga(slug), [slug])
  const usluga = useUcitavanje(ucitaj)
  const nazivGrada = useNazivGrada()
  const kategorijaPoId = useKategorijePoId()
  const [razlog, setRazlog] = useState('')
  const [odluka, setOdluka] = useState({ salje: false, greska: null })

  async function odluci(akcija) {
    setOdluka({ salje: true, greska: null })
    try {
      await akcija()
      ocistiKes(['/usluge', '/ponudjaci']) // odobrena usluga treba odmah da se vidi na javnim stranicama
      setRazlog('')
      setOdluka({ salje: false, greska: null })
      usluga.osvezi()
    } catch (g) {
      setOdluka({ salje: false, greska: g })
    }
  }
  const odobri = () => {
    if (window.confirm('Odobriti uslugu? Postaće javna.')) odluci(() => odobriUslugu(slug))
  }
  const odbij = (e) => {
    e.preventDefault()
    odluci(() => odbijUslugu(slug, razlog))
  }

  if (usluga.status === 'ucitavanje') return <main className="sadrzaj stranica admin"><Ucitavanje /></main>
  if (usluga.status === 'greska') {
    return <main className="sadrzaj stranica admin"><Greska greska={usluga.greska} nijePronadjeno="Usluga nije pronađena." /></main>
  }

  const u = usluga.podaci
  const k = kategorijaPoId(u.kategorija)
  const naCekanju = u.status === 'NA_CEKANJU'

  return (
    <main className="sadrzaj stranica admin">
      <Link className="izvor" to="/admin/usluge">← Sve usluge</Link>
      <div className="admin-naslov">
        <h1>{u.naziv}</h1>
        <Status status={u.status} />
      </div>

      <div className="admin-mreza">
        <section className="admin-kartica">
          <h2>Osnovno</h2>
          <dl className="podaci">
            <dt>Ponuđač</dt><dd><Link className="izvor" to={`/ponudjac/${u.ponudjac.slug}`}>{u.ponudjac.ime}</Link></dd>
            <dt>Kategorija</dt><dd>{k ? `${k.ikona} ${k.naziv}` : u.kategorija}</dd>
            <dt>Grad</dt><dd>{nazivGrada(u.grad)}</dd>
            <dt>Trajanje</dt><dd>{formatTrajanje(u.trajanje)}</dd>
            <dt>Poslato</dt><dd>{datum(u.izmenjeno, true)}</dd>
            {u.odluceno && (<><dt>Odlučeno</dt><dd>{datum(u.odluceno, true)}</dd></>)}
            {u.razlogOdbijanja && (<><dt>Razlog odbijanja</dt><dd>{u.razlogOdbijanja}</dd></>)}
          </dl>
        </section>

        <section className="admin-kartica">
          <h2>Cene</h2>
          <table className="tabela-cena">
            <tbody>
              {u.cene.map((c) => (
                <tr key={c.min}>
                  <td>{c.oznaka}</td>
                  <td className="tiho mali">{c.min === c.max ? c.min : `${c.min}–${c.max}`} os.</td>
                  <td><strong>{c.iznos.toLocaleString('sr-RS')} RSD</strong> <span className="tiho mali">{JEDINICA_CENE[c.po]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {u.ukljuceno.length > 0 && (
            <>
              <h2 className="razmak-gore">Uključeno</h2>
              <ul className="ukljuceno-lista">{u.ukljuceno.map((s) => <li key={s}>{s}</li>)}</ul>
            </>
          )}
        </section>
      </div>

      <section className="admin-kartica admin-tekst">
        <h2>Kratak opis</h2>
        <p>{u.kratakOpis}</p>
        <h2>Opis</h2>
        {u.opis.map((pasus, i) => <p key={i}>{pasus}</p>)}
      </section>

      {naCekanju && (
        <section className="admin-kartica admin-odluka">
          <h2>Odluka</h2>
          <p className="tiho mali">Odobrena usluga odmah postaje javna. Ponuđač vidi razlog odbijanja i može da ispravi uslugu.</p>
          <button className="dugme" onClick={odobri} disabled={odluka.salje}>Odobri uslugu</button>
          <form onSubmit={odbij} className="odbijanje">
            <Polje kao="textarea" rows={2} oznaka="Razlog odbijanja" name="razlog" value={razlog}
              onChange={(e) => setRazlog(e.target.value)} greska={odluka.greska?.polja?.razlog}
              napomena="Napišite šta treba ispraviti." />
            <button className="dugme dugme-sporedno" type="submit" disabled={odluka.salje}>Odbij uslugu</button>
          </form>
          {odluka.greska && !odluka.greska.polja?.razlog && (
            <p className="forma-greska" role="alert">{odluka.greska.message}</p>
          )}
        </section>
      )}
    </main>
  )
}
