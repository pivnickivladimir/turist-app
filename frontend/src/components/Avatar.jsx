const inicijali = (ime) =>
  ime
    .replace(/ i /g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((d) => d[0])
    .join('')
    .toUpperCase()

export default function Avatar({ ime, boja = '#0c4076', velicina = 44 }) {
  return (
    <span
      className="avatar"
      style={{ width: velicina, height: velicina, background: boja, fontSize: velicina * 0.38 }}
      aria-hidden="true"
    >
      {inicijali(ime)}
    </span>
  )
}
