// Nalozi i prijava (docs/API.md, „Nalozi i prijava“).
import { ApiGreska, zahtev } from './klijent'
import { procitajToken } from './token'

// DEMO REŽIM: backend još nema /api/auth endpointe. Dok je ovo true, nalozi se čuvaju samo u ovom
// pretraživaču (localStorage), a odgovori imaju isti oblik kao pravi API. Kad backend napravi
// endpointe, postavi na false i ništa drugo ne treba menjati.
export const DEMO_PRIJAVA = true

// Odgovor prijave i registracije: { token, korisnik }.
export const registracija = (podaci) =>
  DEMO_PRIJAVA ? demo.registracija(podaci) : zahtev('/auth/registracija', { metod: 'POST', telo: podaci })

export const prijava = (podaci) =>
  DEMO_PRIJAVA ? demo.prijava(podaci) : zahtev('/auth/prijava', { metod: 'POST', telo: podaci })

// Trenutno prijavljeni korisnik (za proveru sačuvanog tokena). 401 = token više ne važi.
export const ja = () => (DEMO_PRIJAVA ? demo.ja() : zahtev('/auth/ja'))

// ---------- Demo implementacija (briše se kad backend bude spreman) ----------

const demo = (() => {
  const KLJUC = 'demo-nalozi'
  const pauza = () => new Promise((r) => setTimeout(r, 350))
  const procitaj = () => {
    try {
      return JSON.parse(localStorage.getItem(KLJUC)) ?? []
    } catch {
      return []
    }
  }
  const sacuvaj = (nalozi) => {
    try {
      localStorage.setItem(KLJUC, JSON.stringify(nalozi))
    } catch {
      // bez storage-a demo nalog važi samo do osvežavanja
    }
  }
  // Ni u demo režimu ne čuvamo lozinku kao običan tekst.
  const hes = async (tekst) => {
    const bajtovi = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tekst))
    return [...new Uint8Array(bajtovi)].map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  const javno = ({ id, ime, email, uloga, ponudjac }) => ({ id, ime, email, uloga, ponudjac })
  const odgovor = (n) => ({ token: `demo.${n.id}`, korisnik: javno(n) })

  // Ista pravila validacije kao u docs/API.md.
  function proveri({ ime, email, lozinka }) {
    const polja = {}
    if (!ime || ime.trim().length < 2) polja.ime = 'Unesite ime (bar 2 znaka).'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email ?? '')) polja.email = 'Unesite ispravan email.'
    if (!lozinka || lozinka.length < 8) polja.lozinka = 'Lozinka mora imati bar 8 znakova.'
    if (Object.keys(polja).length) throw new ApiGreska(400, 'Proverite unete podatke.', polja)
  }

  return {
    async registracija({ ime, email, lozinka }) {
      await pauza()
      proveri({ ime, email, lozinka })
      const nalozi = procitaj()
      const mali = email.trim().toLowerCase()
      if (nalozi.some((n) => n.email.toLowerCase() === mali)) {
        throw new ApiGreska(409, 'Nalog sa ovim emailom već postoji.', { email: 'Nalog sa ovim emailom već postoji.' })
      }
      const nalog = {
        id: Math.max(0, ...nalozi.map((n) => n.id)) + 1,
        ime: ime.trim(),
        email: email.trim(),
        uloga: 'TURISTA',
        ponudjac: null,
        lozinka: await hes(lozinka),
      }
      sacuvaj([...nalozi, nalog])
      return odgovor(nalog)
    },

    async prijava({ email, lozinka }) {
      await pauza()
      const mali = (email ?? '').trim().toLowerCase()
      const nalog = procitaj().find((n) => n.email.toLowerCase() === mali)
      if (!nalog || nalog.lozinka !== (await hes(lozinka ?? ''))) {
        throw new ApiGreska(401, 'Pogrešan email ili lozinka.')
      }
      return odgovor(nalog)
    },

    async ja() {
      await pauza()
      const id = Number(procitajToken()?.replace('demo.', ''))
      const nalog = procitaj().find((n) => n.id === id)
      if (!nalog) throw new ApiGreska(401, 'Prijava je istekla.')
      return javno(nalog)
    },
  }
})()
