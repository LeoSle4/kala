import type { ItemDashboard } from '../api/tipos'

// El panel principal dibuja una proporción de sí/no, así que solo un indicador en escala de 0 a 1 puede ser el principal. Sin información
// de escala (servidores antiguos), un ítem sin promedio conserva su rol anterior.
function esSiNo(item: ItemDashboard): boolean {
  if (item.valorMin != null && item.valorMax != null) return item.valorMax - item.valorMin === 1
  return item.mediaEstimada === null
}

export function separarPrincipal(items: ItemDashboard[]): { principal: ItemDashboard | null; resto: ItemDashboard[] } {
  const indice = items.findIndex(esSiNo)
  if (indice < 0) return { principal: null, resto: items }
  return { principal: items[indice], resto: items.filter((_, i) => i !== indice) }
}
