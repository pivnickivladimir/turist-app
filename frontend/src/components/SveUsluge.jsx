import { USLUGE } from '../data/usluge'
import KarticaUsluge from './KarticaUsluge'
import Otkrij from './Otkrij'

// Sekcija na početnoj stranici: pregled svih usluga iz zajedničkog izvora podataka.
export default function SveUsluge() {
  return (
    <section className="sve-usluge">
      <Otkrij>
        <span className="nadnaslov">Ponuda</span>
        <h2>Iskustva koja vas čekaju</h2>
        <p className="tiho podnaslov-sekcije">
          {USLUGE.length} ponuda lokalnih vodiča i domaćina širom Srbije.
        </p>
      </Otkrij>
      <div className="mreza-usluga">
        {USLUGE.map((u, i) => (
          <Otkrij key={u.id} kasnjenje={(i % 3) * 110}>
            <KarticaUsluge usluga={u} prikaziGrad animacija={false} />
          </Otkrij>
        ))}
      </div>
    </section>
  )
}
