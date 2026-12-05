// JWT token prijavljenog korisnika. Čuva se u localStorage da prijava preživi osvežavanje stranice.
const KLJUC = 'token'

export function procitajToken() {
  try {
    return localStorage.getItem(KLJUC)
  } catch {
    return null
  }
}

export function sacuvajToken(token) {
  try {
    if (token) localStorage.setItem(KLJUC, token)
    else localStorage.removeItem(KLJUC)
  } catch {
    // Privatni režim ili blokiran storage: prijava tada važi samo dok je stranica otvorena.
  }
}
