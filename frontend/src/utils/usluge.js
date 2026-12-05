// Pomoćne funkcije za prikaz usluga. Podaci stižu sa backenda (src/api), a ovde je samo računanje i formatiranje.
//
// Cene su u dinarima (RSD) i prikazuju se u valuti koju korisnik izabere.
// Svaka usluga ima cenovne stepene po broju ljudi:
//   po: 'osoba' -> iznos se množi brojem osoba
//   po: 'grupa' -> iznos važi za celu grupu
//   po: 'noc'   -> iznos važi za jednu noć smeštaja

// Najniža cena za karticu: "od X po osobi" ili "od X po noći".
export function pocetnaCena(u) {
  const poJedinici = u.cene.filter((c) => c.po !== 'grupa')
  const izvor = poJedinici.length ? poJedinici : u.cene
  return izvor.reduce((min, c) => (c.iznos < min.iznos ? c : min), izvor[0])
}

// Koji cenovni stepen važi za dati broj ljudi i koliko košta (za jednu noć kod smeštaja).
export function cenaZa(u, brojLjudi) {
  const stepen = u.cene.find((c) => brojLjudi >= c.min && brojLjudi <= c.max)
  if (!stepen) return null
  const ukupno = stepen.po === 'osoba' ? stepen.iznos * brojLjudi : stepen.iznos
  return { stepen, ukupno }
}

export const maksimumLjudi = (u) => Math.max(...u.cene.map((c) => c.max))

const SATI = (v) => (v === 1 ? 'sat' : v < 5 ? 'sata' : 'sati')
const NOCI = (v) => (v === 1 ? 'noć' : 'noći')

export function formatTrajanje({ vrednost, jedinica, minimum }) {
  const broj = String(vrednost).replace('.', ',')
  if (jedinica === 'h') return `${broj} ${SATI(vrednost)}`
  if (jedinica === 'dan') return vrednost === 1 ? 'Ceo dan' : `${broj} dana`
  if (jedinica === 'noc') return `${minimum ? 'min. ' : ''}${broj} ${NOCI(vrednost)}`
  return `${broj} ${jedinica}`
}

export const JEDINICA_CENE = { osoba: 'po osobi', grupa: 'za grupu', noc: 'po noći' }
