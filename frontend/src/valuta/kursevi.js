// Kursevi se preuzimaju sa besplatnog API-ja (bez ključa) i čuvaju 12 sati u browseru.
// Osnova je dinar: kursevi[X] = koliko jedinica valute X vredi 1 RSD.
const API = 'https://open.er-api.com/v6/latest/RSD'
const KLJUC = 'kursevi-rsd'
const TRAJANJE_KESA = 12 * 60 * 60 * 1000

// Rezervni kursevi ako API nije dostupan (približni, decembar 2026).
export const REZERVNI_KURSEVI = { RSD: 1, EUR: 0.0085, USD: 0.0092, GBP: 0.0073, CHF: 0.0079 }

export async function ucitajKurseve() {
  try {
    const sacuvano = JSON.parse(localStorage.getItem(KLJUC) ?? 'null')
    if (sacuvano && Date.now() - sacuvano.vreme < TRAJANJE_KESA) return sacuvano.kursevi
  } catch {
    /* oštećen keš: preuzmi ponovo */
  }
  const r = await fetch(API)
  const j = await r.json()
  if (j.result !== 'success') throw new Error('Kursevi nisu dostupni')
  localStorage.setItem(KLJUC, JSON.stringify({ vreme: Date.now(), kursevi: j.rates }))
  return j.rates
}

// Najčešće valute idu na vrh liste, ostale abecedno ispod.
export const POPULARNE = ['EUR', 'RSD', 'USD', 'GBP', 'CHF', 'AUD', 'CAD', 'JPY', 'CNY', 'RUB', 'HUF', 'BAM', 'HRK', 'MKD', 'BGN', 'RON', 'TRY', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK']
