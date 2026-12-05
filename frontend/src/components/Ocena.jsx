// Zvezdica + prosečna ocena + broj recenzija: "★ 4,8 (12)"
export default function Ocena({ prosek, broj, velika = false }) {
  if (!broj) return <span className="ocena ocena-nova">Novo</span>
  return (
    <span className={`ocena${velika ? ' ocena-velika' : ''}`}>
      <span className="ocena-zvezda" aria-hidden="true">★</span>
      {prosek.toFixed(1).replace('.', ',')}
      <span className="ocena-broj">({broj})</span>
    </span>
  )
}

export function Zvezdice({ ocena }) {
  return (
    <span className="zvezdice" aria-label={`Ocena ${ocena} od 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= ocena ? 'puna' : ''}>★</span>
      ))}
    </span>
  )
}
