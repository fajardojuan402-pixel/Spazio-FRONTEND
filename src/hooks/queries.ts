// Hooks de TanStack Query sobre el ApiClient: carga, error, reintento y caché.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { useSesion } from '../session/SesionContext'
import type {
  AddAvailabilityRequest,
  AddRecurringAvailabilityRequest,
  CreateBookingRequest,
  CreateSpaceRequest,
  EstadoFiltro,
  PayRequest,
  RateBookingRequest,
  SearchParams,
  UpdateSpaceRequest,
} from '../api/types'

// --- Búsqueda y espacios ----------------------------------------------------

export function useSearchSpaces(params: SearchParams, enabled: boolean) {
  return useQuery({
    queryKey: ['spaces', 'search', params],
    queryFn: () => api.searchSpaces(params),
    enabled,
  })
}

export function useSpace(id: string | undefined) {
  return useQuery({
    queryKey: ['space', id],
    queryFn: () => api.getSpace(id!),
    enabled: !!id,
  })
}

// --- Publicar ---------------------------------------------------------------

export function useCreateSpace() {
  return useMutation({
    mutationFn: (body: CreateSpaceRequest) => api.createSpace(body),
  })
}

// --- Mis espacios (gestión del anfitrión) -----------------------------------

export function useMySpaces() {
  const { cuenta } = useSesion()
  return useQuery({
    // Incluimos el id del usuario en la clave para que la caché nunca se
    // comparta entre cuentas distintas en la misma pestaña.
    queryKey: ['spaces', 'mine', cuenta?.id],
    queryFn: () => api.mySpaces(),
  })
}

export function useUpdateSpace() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateSpaceRequest }) =>
      api.updateSpace(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['spaces', 'mine'] }),
  })
}

export function useDeleteSpace() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.deleteSpace(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['spaces', 'mine'] }),
  })
}

export function useAvailabilities(spaceId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ['availabilities', spaceId],
    queryFn: () => api.listAvailabilities(spaceId!),
    enabled: !!spaceId && enabled,
  })
}

export function useAddAvailability() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: AddAvailabilityRequest) => api.addAvailability(body),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['availabilities', variables.spaceId] })
      qc.invalidateQueries({ queryKey: ['spaces', 'mine'] })
    },
  })
}

export function useAddRecurringAvailability() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: AddRecurringAvailabilityRequest) => api.addRecurringAvailability(body),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['availabilities', variables.spaceId] })
      qc.invalidateQueries({ queryKey: ['spaces', 'mine'] })
    },
  })
}

export function useRemoveAvailability() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string; spaceId: string }) => api.removeAvailability(id),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['availabilities', variables.spaceId] })
      qc.invalidateQueries({ queryKey: ['spaces', 'mine'] })
    },
  })
}

// --- Reservas ---------------------------------------------------------------

export function useCreateBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateBookingRequest) => api.createBooking(body),
    // Una reserva nueva retiene el periodo: refrescamos "Mis reservas".
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings', 'me'] }),
  })
}

export function useBooking(id: string | undefined) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => api.getBooking(id!),
    enabled: !!id,
  })
}

export function usePayBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PayRequest }) => api.payBooking(id, body),
    // Tras pagar cambia el estado de la reserva: refrescamos su detalle y la lista.
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['booking', variables.id] })
      qc.invalidateQueries({ queryKey: ['bookings', 'me'] })
    },
  })
}

export function useReleaseHold() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.releaseHold(id),
    // Liberar el hold libera el periodo y puede cambiar la reserva: refrescamos.
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ['booking', id] })
      qc.invalidateQueries({ queryKey: ['bookings', 'me'] })
    },
  })
}

export function useMyBookings(estado: EstadoFiltro) {
  const { cuenta } = useSesion()
  return useQuery({
    // El id del usuario forma parte de la clave para que las reservas nunca
    // se compartan entre cuentas distintas en la misma pestaña.
    queryKey: ['bookings', 'me', cuenta?.id, estado],
    queryFn: () => api.myBookings(estado),
  })
}

export function useCancelPreview(id: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ['booking', id, 'cancel-preview'],
    queryFn: () => api.cancelPreview(id!),
    enabled: !!id && enabled,
    staleTime: 0,
  })
}

export function useCancelBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.cancelBooking(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ['bookings', 'me'] })
      // También el detalle de esa reserva y su preview de cancelación.
      qc.invalidateQueries({ queryKey: ['booking', id] })
    },
  })
}

// --- Calificaciones (RI-05) -------------------------------------------------

export function useRateBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: RateBookingRequest) => api.rateBooking(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings', 'me'] }),
  })
}

export function useUserRatingSummary(userId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ['ratings', 'summary', userId],
    queryFn: () => api.userRatingSummary(userId!),
    enabled: !!userId && enabled,
  })
}

export function useUserRatings(userId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ['ratings', 'user', userId],
    queryFn: () => api.userRatings(userId!),
    enabled: !!userId && enabled,
  })
}
