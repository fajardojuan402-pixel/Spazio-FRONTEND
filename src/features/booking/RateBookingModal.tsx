import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import Alert from '../../components/ui/Alert'
import StarRating from '../../components/ui/StarRating'
import { useRateBooking } from '../../hooks/queries'
import { useToast } from '../../components/ui/toast'
import { ApiException, type BookingListItem } from '../../api/types'

const MAX_COMENTARIO = 1000

/**
 * Modal para calificar una reserva finalizada (RI-05). Puntaje 1–5 obligatorio
 * y comentario opcional. El backend valida que la reserva esté confirmada, que
 * su periodo haya terminado y que no se haya calificado antes.
 */
export default function RateBookingModal({
  reserva,
  open,
  onClose,
}: {
  reserva: BookingListItem
  open: boolean
  onClose: () => void
}) {
  const calificar = useRateBooking()
  const toast = useToast()
  const [score, setScore] = useState(0)
  const [comentario, setComentario] = useState('')
  const [error, setError] = useState<string | null>(null)

  const enviar = async () => {
    setError(null)
    if (score < 1) {
      setError('Elige un puntaje de 1 a 5 estrellas.')
      return
    }
    try {
      await calificar.mutateAsync({
        bookingId: reserva.id,
        score,
        comentario: comentario.trim() || undefined,
      })
      toast.show('¡Gracias! Tu calificación quedó registrada.', 'success')
      onClose()
    } catch (e) {
      const msg =
        e instanceof ApiException ? e.message : 'No pudimos registrar tu calificación. Inténtalo de nuevo.'
      setError(msg)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Calificar tu experiencia">
      <div className="flex items-center gap-3">
        <img src={reserva.espacio.foto} alt="" className="h-14 w-14 flex-none rounded-lg object-cover" />
        <div className="min-w-0">
          <p className="truncate font-bold text-ink">{reserva.espacio.titulo}</p>
          <p className="truncate text-sm text-subtle">{reserva.espacio.direccion}</p>
        </div>
      </div>

      <div className="mt-6">
        <p className="mb-2 text-sm font-semibold text-ink">¿Cómo estuvo tu experiencia?</p>
        <StarRating value={score} onChange={setScore} size={32} ariaLabel="Puntaje de la experiencia" />
      </div>

      <div className="mt-5">
        <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="comentario-rating">
          Comentario (opcional)
        </label>
        <textarea
          id="comentario-rating"
          rows={3}
          maxLength={MAX_COMENTARIO}
          placeholder="Cuéntale a otros cómo fue tu experiencia."
          className="w-full resize-none rounded-lg border border-line bg-white px-4 py-3 text-sm text-ink focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
        />
        <p className="mt-1.5 text-sm text-subtle">{comentario.length}/{MAX_COMENTARIO}</p>
      </div>

      {error && (
        <Alert tone="danger" className="mt-3">
          {error}
        </Alert>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={enviar} loading={calificar.isPending} disabled={score < 1}>
          Enviar calificación
        </Button>
      </div>
    </Modal>
  )
}
