// Selector del ApiClient: mock en memoria o adaptador al backend real, según
// VITE_USE_MOCK. El adaptador (backendClient) traduce el contrato del frontend
// (español) al contrato del backend de SPAZIO (FastAPI async, inglés, /api/v1).
import type { ApiClient } from './contract'
import { BackendApiClient } from './backend/backendClient'
import { MockApiClient } from './mock/mockClient'

const useMock = import.meta.env.VITE_USE_MOCK === 'true'
const baseUrl = import.meta.env.VITE_API_URL ?? ''

export const api: ApiClient = useMock ? new MockApiClient() : new BackendApiClient(baseUrl)

export const IS_MOCK = useMock

/**
 * Reinicia el estado de dominio del cliente al cambiar de sesión. En modo mock
 * limpia el estado en memoria (reservas, espacios, calificaciones) para que no
 * se filtre entre usuarios en la misma pestaña. Con el backend real no hay
 * estado local que reiniciar, así que es una operación nula.
 */
export function resetApiState(): void {
  if (api instanceof MockApiClient) api.reset()
}
