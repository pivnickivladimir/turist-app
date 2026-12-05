import { useUsluge } from '../api'
import KarticaUsluge from './KarticaUsluge'
import Otkrij from './Otkrij'
import { Greska, Ucitavanje } from './Stanje'

// Sekcija na početnoj stranici: pregled svih usluga (GET /api/usluge).
export default function SveUsluge() {
  const stanje = useUsluge()
  const usluge = stanje.podaci ?? []

  return (
    <section className="sve-usluge">
      <Otkrij>
        <span className="nadnaslov">Ponuda</span>
        <h2>Iskustva koja vas čekaju</h2>
        {stanje.status === 'ok' && (
          <p className="tiho podnaslov-sekcije">{usluge.length} ponuda lokalnih vodiča i domaćina širom Srbije.</p>
        )}
      </Otkrij>
      {stanje.status === 'ucitavanje' && <Ucitavanje />}
      {stanje.status === 'greska' && <Greska greska={stanje.greska} />}
      <div className="mreza-usluga">
        {usluge.map((u, i) => (
          <Otkrij key={u.slug} kasnjenje={(i % 3) * 110}>
            <KarticaUsluge usluga={u} prikaziGrad animacija={false} />
          </Otkrij>
        ))}
      </div>
    </section>
  )
}
