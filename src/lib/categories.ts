// Categorías de espacio de SPAZIO.
//
// Los valores (SpaceCategory) coinciden EXACTAMENTE con el enum del backend
// (app/models/space.py → SpaceCategory y el tipo PostgreSQL space_category):
//   PARKING, STORAGE, OFFICES, EVENTS, SPORTS, STUDIOS, COMMERCIAL
//
// Alcance del MVP: solo PARKING está habilitado. Las demás categorías ya están
// contempladas en el proyecto (PMP §7.1.1) y se muestran, pero no se pueden
// seleccionar todavía (enabled: false), hasta que se habiliten en una entrega
// posterior.

/** Identificadores de categoría, iguales al enum del backend. */
export type SpaceCategory =
  | 'PARKING'
  | 'STORAGE'
  | 'OFFICES'
  | 'EVENTS'
  | 'SPORTS'
  | 'STUDIOS'
  | 'COMMERCIAL'

export interface SpaceCategoryInfo {
  value: SpaceCategory
  /** Etiqueta en español para mostrar en la interfaz. */
  label: string
  /** Si la categoría puede seleccionarse en el MVP actual. */
  enabled: boolean
}

/**
 * Catálogo de categorías de espacio contempladas en el proyecto (PMP §7.1.1).
 * Por ahora únicamente "Parqueadero" está habilitado.
 */
export const SPACE_CATEGORIES: readonly SpaceCategoryInfo[] = [
  { value: 'PARKING', label: 'Parqueadero', enabled: true },
  { value: 'STORAGE', label: 'Almacenamiento', enabled: false },
  { value: 'OFFICES', label: 'Oficinas', enabled: false },
  { value: 'EVENTS', label: 'Eventos', enabled: false },
  { value: 'SPORTS', label: 'Deporte', enabled: false },
  { value: 'STUDIOS', label: 'Estudios', enabled: false },
  { value: 'COMMERCIAL', label: 'Espacio comercial', enabled: false },
]

/** Categoría habilitada por defecto en el MVP. */
export const DEFAULT_SPACE_CATEGORY: SpaceCategory = 'PARKING'

/** Etiqueta en español de una categoría; cae en el value si no se conoce. */
export function categoryLabel(value: SpaceCategory): string {
  return SPACE_CATEGORIES.find((c) => c.value === value)?.label ?? value
}
