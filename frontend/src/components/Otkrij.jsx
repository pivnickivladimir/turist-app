import { useEffect, useRef, useState } from 'react'

// Omotač koji sadržaj „podigne“ i prikaže kada prvi put uđe u ekran tokom skrolovanja.
export default function Otkrij({ children, kasnjenje = 0, className = '' }) {
  const ref = useRef(null)
  const [vidljivo, setVidljivo] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const el = ref.current
    if (!el || vidljivo) return
    const posmatrac = new IntersectionObserver(
      ([unos]) => {
        if (unos.isIntersecting) {
          setVidljivo(true)
          posmatrac.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' },
    )
    posmatrac.observe(el)
    return () => posmatrac.disconnect()
  }, [vidljivo])

  return (
    <div
      ref={ref}
      className={`otkrij${vidljivo ? ' vidljivo' : ''} ${className}`}
      style={{ transitionDelay: vidljivo ? `${kasnjenje}ms` : '0ms' }}
    >
      {children}
    </div>
  )
}
