// Zamenska slika za uslugu bez fotografija: blagi prelaz boja i ikona kategorije.
// Boja prelaza zavisi od kategorije, da kartice u listi ne izgledaju sve isto.
const BOJE = {
  priroda: ['#d8ead2', '#a9cf9b'],
  znamenitosti: ['#efe3cf', '#d6b98d'],
  'sport-rekreacija': ['#d4e6f1', '#93bfdc'],
}

export default function ZamenskaSlika({ kategorija, tekst, className = '' }) {
  const [od, doBoje] = BOJE[kategorija?.id] ?? ['#ece9e4', '#d3cec6']
  return (
    <div className={`zamenska-slika ${className}`} style={{ background: `linear-gradient(135deg, ${od}, ${doBoje})` }}
      role="img" aria-label={tekst ? `${tekst}: fotografija još nije dodata` : 'Fotografija još nije dodata'}>
      <span className="zamenska-slika-ikona" aria-hidden="true">{kategorija?.ikona ?? '📷'}</span>
      <span className="zamenska-slika-tekst" aria-hidden="true">Fotografija još nije dodata</span>
    </div>
  )
}
