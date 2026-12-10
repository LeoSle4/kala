// Comportamiento de teclado del select personalizado, sin depender del DOM para poder probarlo.

export interface OpcionSelector {
  valor: string
  texto: string
}

// Siguiente índice activo para una tecla de navegación. Se detiene en los extremos en lugar de dar la vuelta.
export function moverIndice(actual: number, tecla: string, total: number): number {
  if (total <= 0) return -1
  if (tecla === 'Home') return 0
  if (tecla === 'End') return total - 1
  if (tecla === 'ArrowDown') return actual < 0 ? 0 : Math.min(total - 1, actual + 1)
  if (tecla === 'ArrowUp') return actual < 0 ? total - 1 : Math.max(0, actual - 1)
  return actual
}

const normalizar = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

// Búsqueda al teclear: la primera opción que empieza con lo escrito. Una sola letra repetida recorre las opciones
// que empiezan con ella, empezando después de la actual.
export function buscarPorPrefijo(opciones: OpcionSelector[], escrito: string, desde: number): number {
  const q = normalizar(escrito)
  if (!q || opciones.length === 0) return -1
  const n = opciones.length
  const inicio = q.length === 1 ? desde + 1 : desde
  for (let k = 0; k < n; k++) {
    const i = (((inicio + k) % n) + n) % n
    if (normalizar(opciones[i].texto).startsWith(q)) return i
  }
  return -1
}
