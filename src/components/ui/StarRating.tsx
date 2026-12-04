import { useState } from 'react'
import { Star } from 'lucide-react'

interface StarRatingProps {
  /** Puntaje actual (1–5). En modo lectura puede ser decimal para el promedio. */
  value: number
  /** Si se pasa, el componente es interactivo y notifica el puntaje elegido. */
  onChange?: (score: number) => void
  /** Tamaño del icono en px. */
  size?: number
  /** Etiqueta accesible del grupo (modo interactivo). */
  ariaLabel?: string
}

/**
 * Estrellas de calificación (RI-05). Sin onChange es solo lectura (admite
 * promedios con media estrella); con onChange es un selector 1–5 accesible.
 */
export default function StarRating({ value, onChange, size = 20, ariaLabel = 'Calificación' }: StarRatingProps) {
  const [hover, setHover] = useState(0)
  const interactive = typeof onChange === 'function'
  const activo = hover || value

  if (!interactive) {
    // Solo lectura: rellena estrellas completas y una media si aplica.
    return (
      <span className="inline-flex items-center gap-0.5" aria-label={`${value} de 5`} role="img">
        {[1, 2, 3, 4, 5].map((i) => {
          const fill = value >= i ? 1 : value >= i - 0.5 ? 0.5 : 0
          return (
            <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
              <Star size={size} className="absolute inset-0 text-line" />
              {fill > 0 && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${fill * 100}%` }}
                >
                  <Star size={size} className="fill-amber-400 text-amber-400" />
                </span>
              )}
            </span>
          )
        })}
      </span>
    )
  }

  return (
    <div className="inline-flex items-center gap-1" role="radiogroup" aria-label={ariaLabel}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} estrella${i !== 1 ? 's' : ''}`}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange?.(i)}
          className="rounded transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
        >
          <Star
            size={size}
            className={i <= activo ? 'fill-amber-400 text-amber-400' : 'text-line'}
          />
        </button>
      ))}
    </div>
  )
}
