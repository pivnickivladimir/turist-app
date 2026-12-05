import { useCallback, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGradovi, useKategorije } from '../api'
import { ocistiKes } from '../api/klijent'
import { izmeniUslugu, mojaUsluga, novaUsluga } from '../api/usluge'
import Polje from '../components/Polje'
import { Greska, Ucitavanje } from '../components/Stanje'
import { useUcitavanje } from '../utils/useUcitavanje'

// "/nalog/usluge/nova" i "/nalog/usluge/:slug": forma usluge ponuđača (docs/API.md, „/api/ja/usluge“).
export default function FormaUsluge() {
  const { slug } = useParams()
  if (!slug) return <Forma pocetno={PRAZNA} />
  return <IzmenaUsluge slug={slug} key={slug} />
}

function IzmenaUsluge({ slug }) {
  const ucitaj = useCallback(() => mojaUsluga(slug), [slug])
  const usluga = useUcitavanje(ucitaj)
  if (usluga.status === 'ucitavanje') return <Ucitavanje />
  if (usluga.status === 'greska') return <Greska greska={usluga.greska} nijePronadjeno="Usluga nije pronađena." />
  return <Forma slug={slug} pocetno={izDto(usluga.podaci)} status={usluga.podaci.status} />
}

let sledeciKljuc = 1
const noviStepen = (od = 1) => ({ kljuc: sledeciKljuc++, oznaka: '', min: String(od), max: '', iznos: '', po: 'osoba' })

const PRAZNA = {
  naziv: '',
  kategorija: '',
  grad: '',
  kratakOpis: '',
  opis: '',
  trajanjeVrednost: '',
  trajanjeJedinica: 'h',
  minimum: false,
  ukljuceno: '',
  cene: [noviStepen(1)],
}

// UslugaPonudjaca -> stanje forme (sve vrednosti kao tekst, kao u poljima).
function izDto(u) {
  return {
    naziv: u.naziv,
    kategorija: u.kategorija,
    grad: u.grad,
    kratakOpis: u.kratakOpis,
    opis: u.opis.join('\n\n'),
    trajanjeVrednost: String(u.trajanje.vrednost).replace('.', ','),
    trajanjeJedinica: u.trajanje.jedinica,
    minimum: Boolean(u.trajanje.minimum),
    ukljuceno: u.ukljuceno.join('\n'),
    cene: u.cene.map((c) => ({ kljuc: sledeciKljuc++, oznaka: c.oznaka, min: String(c.min), max: String(c.max), iznos: String(c.iznos), po: c.po })),
  }
}

// "2,5" -> 2.5; prazno -> null (backend tada kaže šta nedostaje).
const broj = (s) => {
  const t = String(s).trim().replace(',', '.')
  return t === '' ? null : Number(t)
}

const OSOBA = (n) => (n === 1 ? 'osoba' : n % 10 >= 2 && n % 10 <= 4 && (n < 12 || n > 14) ? 'osobe' : 'osoba')

// Predlog oznake kad je ponuđač ne upiše: "1 osoba", "2–5 osoba", "Grupa 1–10".
function predlogOznake({ min, max, po }) {
  const od = broj(min)
  const doo = broj(max)
  if (!od || !doo) return ''
  const opseg = od === doo ? String(od) : `${od}–${doo}`
  return po === 'grupa' ? `Grupa ${opseg}` : `${opseg} ${OSOBA(doo)}`
}

// Stanje forme -> telo za POST/PUT.
function uTelo(p) {
  return {
    naziv: p.naziv.trim(),
    kategorija: p.kategorija,
    grad: p.grad,
    kratakOpis: p.kratakOpis.trim(),
    // Pasusi su odvojeni praznim redom, stavke "šta je uključeno" novim redom.
    opis: p.opis.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
    trajanje: { vrednost: broj(p.trajanjeVrednost), jedinica: p.trajanjeJedinica, minimum: p.minimum },
    ukljuceno: p.ukljuceno.split('\n').map((s) => s.trim()).filter(Boolean),
    cene: p.cene.map((c) => ({
      oznaka: c.oznaka.trim() || predlogOznake(c),
      min: broj(c.min),
      max: broj(c.max),
      iznos: broj(c.iznos),
      po: c.po,
    })),
  }
}

// Isto pravilo kao na backendu: od 1 osobe, bez preklapanja i rupa. Vraća { kljuc: poruka } ili {}.
function proveriStepene(cene) {
  if (cene.some((c) => c.min == null || c.max == null || c.min > c.max)) return {}
  const p = [...cene].sort((a, b) => a.min - b.min)
  if (p[0].min !== 1) return { cene: 'Prvi stepen mora da počne od 1 osobe.' }
  for (let i = 1; i < p.length; i++) {
    if (p[i].min <= p[i - 1].max) return { cene: `Stepeni se preklapaju: ${p[i - 1].oznaka} i ${p[i].oznaka}.` }
    if (p[i].min > p[i - 1].max + 1) {
      const od = p[i - 1].max + 1
      const doo = p[i].min - 1
      return { cene: `Nedostaje stepen za ${od === doo ? od : `${od}–${doo}`} osoba.` }
    }
  }
  return {}
}

// fieldErrors sa backenda ("opis[0]", "trajanje.vrednost", "cene[1].iznos") -> ključevi polja forme.
function greskePolja(polja = {}) {
  const r = {}
  for (const [k, poruka] of Object.entries(polja)) {
    let kljuc = k
    if (k.startsWith('opis')) kljuc = 'opis'
    else if (k.startsWith('ukljuceno')) kljuc = 'ukljuceno'
    else if (k === 'trajanje' || k === 'trajanje.vrednost') kljuc = 'trajanjeVrednost'
    else if (k === 'trajanje.jedinica') kljuc = 'trajanjeJedinica'
    else {
      const m = k.match(/^cene\[(\d+)\]\.(\w+)$/)
      if (m) kljuc = `cene.${m[1]}.${m[2]}`
    }
    r[kljuc] ??= poruka
  }
  return r
}

function Forma({ slug, pocetno, status }) {
  const navigate = useNavigate()
  const kategorije = useKategorije()
  const gradovi = useGradovi()
  const sortiraniGradovi = useMemo(
    () => [...(gradovi.podaci ?? [])].sort((a, b) => a.naziv.localeCompare(b.naziv, 'sr-Latn')),
    [gradovi.podaci],
  )
  const [p, setP] = useState(pocetno)
  const [greske, setGreske] = useState({})
  const [opstaGreska, setOpstaGreska] = useState(null)
  const [salje, setSalje] = useState(false)

  const promeni = (e) => {
    const { name, value, type, checked } = e.target
    setP((s) => ({ ...s, [name]: type === 'checkbox' ? checked : value }))
  }
  const promeniStepen = (kljuc, polje, vrednost) =>
    setP((s) => ({ ...s, cene: s.cene.map((c) => (c.kljuc === kljuc ? { ...c, [polje]: vrednost } : c)) }))
  const dodajStepen = () =>
    setP((s) => {
      const poslednji = broj(s.cene.at(-1)?.max)
      return { ...s, cene: [...s.cene, noviStepen(poslednji ? poslednji + 1 : '')] }
    })
  const ukloniStepen = (kljuc) => setP((s) => ({ ...s, cene: s.cene.filter((c) => c.kljuc !== kljuc) }))

  async function sacuvaj(e) {
    e.preventDefault()
    setOpstaGreska(null)
    const telo = uTelo(p)
    const lokalne = proveriStepene(telo.cene)
    if (Object.keys(lokalne).length) {
      setGreske(lokalne)
      return
    }
    setSalje(true)
    try {
      if (slug) await izmeniUslugu(slug, telo)
      else await novaUsluga(telo)
      ocistiKes(['/usluge', '/ponudjaci'])
      navigate('/nalog/usluge', {
        state: {
          poruka: !slug
            ? 'Usluga je poslata adminu na odobrenje.'
            : status === 'ODOBRENA'
              ? 'Izmene su sačuvane i odmah su javne.'
              : 'Izmene su sačuvane. Usluga čeka odobrenje admina.',
        },
      })
    } catch (g) {
      setSalje(false)
      setGreske(greskePolja(g.polja))
      if (!g.polja || Object.keys(g.polja).length === 0) setOpstaGreska(g.message)
      else setOpstaGreska('Proverite označena polja.')
    }
  }

  return (
    <form className="forma-usluge" onSubmit={sacuvaj} noValidate>
      <div className="moje-usluge-glava">
        <div>
          <Link className="izvor" to="/nalog/usluge">← Moje usluge</Link>
          <h2>{slug ? 'Izmena usluge' : 'Nova usluga'}</h2>
        </div>
      </div>
      {status === 'ODOBRENA' && <p className="tiho mali">Usluga je objavljena; izmene su odmah javne.</p>}
      {status === 'ODBIJENA' && <p className="nalog-obavestenje">Posle izmene usluga ponovo ide adminu na odobrenje.</p>}

      <section className="admin-kartica nalog-forma">
        <h3>Osnovno</h3>
        <Polje oznaka="Naziv" name="naziv" value={p.naziv} onChange={promeni} greska={greske.naziv} maxLength={150}
          napomena="Npr. „Tura kroz Petrovaradinsku tvrđavu“. Od naziva se pravi adresa stranice." required />
        <div className="polja-red">
          <Polje kao="select" oznaka="Kategorija" name="kategorija" value={p.kategorija} onChange={promeni} greska={greske.kategorija} required>
            <option value="">Izaberite…</option>
            {kategorije.podaci?.map((k) => <option key={k.id} value={k.id}>{k.ikona} {k.naziv}</option>)}
          </Polje>
          <Polje kao="select" oznaka="Grad" name="grad" value={p.grad} onChange={promeni} greska={greske.grad} required>
            <option value="">Izaberite…</option>
            {sortiraniGradovi.map((g) => <option key={g.slug} value={g.slug}>{g.naziv}</option>)}
          </Polje>
        </div>
        <Polje kao="textarea" rows={2} oznaka="Kratak opis" name="kratakOpis" value={p.kratakOpis} onChange={promeni}
          greska={greske.kratakOpis} maxLength={300} napomena={`Prikazuje se na kartici. ${p.kratakOpis.trim().length}/300 (najmanje 20).`} required />
        <Polje kao="textarea" rows={7} oznaka="Opis" name="opis" value={p.opis} onChange={promeni} greska={greske.opis}
          napomena="Pasuse odvojite praznim redom." required />
      </section>

      <section className="admin-kartica nalog-forma">
        <h3>Trajanje i šta je uključeno</h3>
        <div className="polja-red">
          <Polje oznaka="Trajanje" name="trajanjeVrednost" inputMode="decimal" value={p.trajanjeVrednost} onChange={promeni}
            greska={greske.trajanjeVrednost} placeholder="npr. 2,5" required />
          <Polje kao="select" oznaka="Jedinica" name="trajanjeJedinica" value={p.trajanjeJedinica} onChange={promeni} greska={greske.trajanjeJedinica}>
            <option value="h">sati</option>
            <option value="dan">dana</option>
            <option value="noc">noći (višednevna tura)</option>
          </Polje>
        </div>
        <label className="potvrda">
          <input type="checkbox" name="minimum" checked={p.minimum} onChange={promeni} />
          <span>Ovo je najmanje trajanje („min.“)</span>
        </label>
        <Polje kao="textarea" rows={4} oznaka="Šta je uključeno (opciono)" name="ukljuceno" value={p.ukljuceno} onChange={promeni}
          greska={greske.ukljuceno} napomena="Jedna stavka u svakom redu, npr. „Licencirani vodič“." />
      </section>

      <section className="admin-kartica nalog-forma">
        <h3>Cene</h3>
        <p className="tiho mali">
          Cena zavisi od broja ljudi. Prvi stepen počinje od 1 osobe, a svaki sledeći odmah posle prethodnog
          (npr. 1, 2–5, 6–10). Iznosi su u dinarima; posetioci ih vide u valuti koju izaberu.
        </p>
        {p.cene.map((c, i) => (
          <div className="stepen-cene" key={c.kljuc}>
            <Polje oznaka="Od (osoba)" name={`cene-${c.kljuc}-min`} inputMode="numeric" value={c.min}
              onChange={(e) => promeniStepen(c.kljuc, 'min', e.target.value)} greska={greske[`cene.${i}.min`]} />
            <Polje oznaka="Do (osoba)" name={`cene-${c.kljuc}-max`} inputMode="numeric" value={c.max}
              onChange={(e) => promeniStepen(c.kljuc, 'max', e.target.value)} greska={greske[`cene.${i}.max`]} />
            <Polje oznaka="Cena (RSD)" name={`cene-${c.kljuc}-iznos`} inputMode="numeric" value={c.iznos}
              onChange={(e) => promeniStepen(c.kljuc, 'iznos', e.target.value)} greska={greske[`cene.${i}.iznos`]} />
            <Polje kao="select" oznaka="Obračun" name={`cene-${c.kljuc}-po`} value={c.po}
              onChange={(e) => promeniStepen(c.kljuc, 'po', e.target.value)} greska={greske[`cene.${i}.po`]}>
              <option value="osoba">po osobi</option>
              <option value="grupa">za celu grupu</option>
              <option value="noc">po noći</option>
            </Polje>
            <Polje oznaka="Oznaka" name={`cene-${c.kljuc}-oznaka`} value={c.oznaka} placeholder={predlogOznake(c) || 'npr. 2–5 osoba'}
              onChange={(e) => promeniStepen(c.kljuc, 'oznaka', e.target.value)} greska={greske[`cene.${i}.oznaka`]} maxLength={60} />
            <button type="button" className="ukloni-stepen" onClick={() => ukloniStepen(c.kljuc)}
              disabled={p.cene.length === 1} aria-label={`Ukloni stepen ${i + 1}`} title="Ukloni stepen">✕</button>
          </div>
        ))}
        {greske.cene && <p className="polje-greska">{greske.cene}</p>}
        <div>
          <button type="button" className="dugme dugme-sporedno" onClick={dodajStepen} disabled={p.cene.length >= 10}>
            + Dodaj stepen
          </button>
        </div>
      </section>

      <p className="tiho mali">Fotografije će moći da se dodaju uskoro; do tada usluga ima zamensku sliku.</p>
      {opstaGreska && <p className="forma-greska" role="alert">{opstaGreska}</p>}
      <div className="nalog-forma-dno">
        <button className="dugme" type="submit" disabled={salje}>
          {salje ? 'Čuvanje…' : status === 'ODOBRENA' ? 'Sačuvaj izmene' : slug ? 'Sačuvaj i pošalji na odobrenje' : 'Pošalji na odobrenje'}
        </button>
        <Link className="dugme dugme-sporedno" to="/nalog/usluge">Otkaži</Link>
      </div>
    </form>
  )
}
