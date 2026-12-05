// Polje forme sa oznakom i porukom greške (greške stižu iz ApiGreska.polja).
// kao: 'input' (podrazumevano), 'textarea' ili 'select' (opcije kao children).
export default function Polje({ oznaka, greska, napomena, kao: Element = 'input', children, ...props }) {
  const id = `polje-${props.name}`
  return (
    <div className={`polje${greska ? ' ima-gresku' : ''}`}>
      <label htmlFor={id}>{oznaka}</label>
      <Element id={id} aria-invalid={Boolean(greska)} aria-describedby={greska ? `${id}-greska` : undefined} {...props}>
        {children}
      </Element>
      {greska ? (
        <span className="polje-greska" id={`${id}-greska`}>{greska}</span>
      ) : (
        napomena && <span className="polje-napomena tiho">{napomena}</span>
      )}
    </div>
  )
}
