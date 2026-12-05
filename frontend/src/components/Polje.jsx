// Polje forme sa oznakom i porukom greške (greške stižu iz ApiGreska.polja).
export default function Polje({ oznaka, greska, napomena, ...props }) {
  const id = `polje-${props.name}`
  return (
    <div className={`polje${greska ? ' ima-gresku' : ''}`}>
      <label htmlFor={id}>{oznaka}</label>
      <input id={id} aria-invalid={Boolean(greska)} aria-describedby={greska ? `${id}-greska` : undefined} {...props} />
      {greska ? (
        <span className="polje-greska" id={`${id}-greska`}>{greska}</span>
      ) : (
        napomena && <span className="polje-napomena tiho">{napomena}</span>
      )}
    </div>
  )
}
