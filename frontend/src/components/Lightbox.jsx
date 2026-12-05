import { useEffect } from 'react'
import { createPortal } from 'react-dom'

// Prikaz slike preko celog ekrana; strelice i Esc rade sa tastature.
// Renderuje se direktno u <body> (portal), da ga roditeljske animacije ne bi zarobile.
export default function Lightbox({ slike, indeks, onPromena, onZatvori }) {
  const slika = slike[indeks]

  useEffect(() => {
    const taster = (e) => {
      if (e.key === 'Escape') onZatvori()
      if (e.key === 'ArrowRight') onPromena((indeks + 1) % slike.length)
      if (e.key === 'ArrowLeft') onPromena((indeks - 1 + slike.length) % slike.length)
    }
    window.addEventListener('keydown', taster)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', taster)
      document.body.style.overflow = ''
    }
  }, [indeks, slike.length, onPromena, onZatvori])

  return createPortal(
    <div className="lightbox" onClick={onZatvori} role="dialog" aria-modal="true">
      <button className="lightbox-zatvori" onClick={onZatvori} aria-label="Zatvori">×</button>
      {slike.length > 1 && (
        <button
          className="lightbox-strelica levo"
          onClick={(e) => { e.stopPropagation(); onPromena((indeks - 1 + slike.length) % slike.length) }}
          aria-label="Prethodna"
        >‹</button>
      )}
      <figure onClick={(e) => e.stopPropagation()} key={slika.url}>
        <img src={slika.url} alt="" />
        <figcaption>
          {indeks + 1} / {slike.length} · Foto: {slika.autor || 'nepoznat autor'}, {slika.licenca} ·{' '}
          <a href={slika.izvor} target="_blank" rel="noreferrer">Wikimedia Commons</a>
        </figcaption>
      </figure>
      {slike.length > 1 && (
        <button
          className="lightbox-strelica desno"
          onClick={(e) => { e.stopPropagation(); onPromena((indeks + 1) % slike.length) }}
          aria-label="Sledeća"
        >›</button>
      )}
    </div>,
    document.body,
  )
}
