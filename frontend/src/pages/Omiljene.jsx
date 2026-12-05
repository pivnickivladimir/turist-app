import { Link } from 'react-router-dom'
import { omiljene } from '../api/omiljene'
import KarticaUsluge from '../components/KarticaUsluge'
import { Greska, Ucitavanje } from '../components/Stanje'
import { useOmiljene } from '../nalog/OmiljeneContext'
import { useUcitavanje } from '../utils/useUcitavanje'

// "/nalog/omiljene" (tab Omiljene): usluge koje korisnik prati. Usluga kojoj se ukloni srce odmah nestaje sa spiska.
export default function Omiljene() {
  const lista = useUcitavanje(omiljene)
  const { jeOmiljena, ucitane } = useOmiljene()

  if (lista.status === 'ucitavanje') return <Ucitavanje />
  if (lista.status === 'greska') return <Greska greska={lista.greska} />

  // Dok se srca ne učitaju, prikazujemo sve sa servera; posle toga samo one koje su i dalje omiljene.
  const vidljive = ucitane ? lista.podaci.filter((u) => jeOmiljena(u.slug)) : lista.podaci

  return (
    <section>
      <div className="moje-usluge-glava">
        <div>
          <h2>Omiljene</h2>
          <p className="tiho mali">Usluge koje ste sačuvali srcem ♥. Poslednje sačuvana je prva.</p>
        </div>
      </div>
      {vidljive.length === 0 ? (
        <div className="prazno-usluge">
          <p>Još niste sačuvali nijednu uslugu. Kliknite na srce na kartici usluge da je sačuvate ovde.</p>
          <Link className="dugme" to="/">Pogledaj usluge</Link>
        </div>
      ) : (
        <div className="mreza-omiljenih">
          {vidljive.map((u) => <KarticaUsluge key={u.slug} usluga={u} prikaziGrad animacija={false} />)}
        </div>
      )}
    </section>
  )
}
