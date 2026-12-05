export default function OpisGrada({ grad, wiki }) {
  return (
    <section className="opis uplivavanje">
      <span className="nadnaslov">O gradu</span>
      <h2>{grad.naziv}</h2>
      {wiki.status === 'ucitavanje' && (
        <div className="skelet" aria-label="Učitavam opis">
          <span /><span /><span />
        </div>
      )}
      {wiki.status === 'greska' && <p className="tiho">Opis trenutno nije dostupan. Pokušajte ponovo kasnije.</p>}
      {wiki.status === 'ok' && (
        <>
          <p className="opis-tekst">{wiki.opis}</p>
          {wiki.link && (
            <a className="izvor" href={wiki.link} target="_blank" rel="noreferrer">
              Pročitajte više na Wikipediji →
            </a>
          )}
        </>
      )}
    </section>
  )
}
