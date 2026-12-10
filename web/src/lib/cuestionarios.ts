import type { ItemDashboard } from '../api/tipos'

export interface GrupoCuestionario {
  codigo: string | null
  titulo: string | null
  // Hacia dónde es mejor: las escalas no miden en el mismo sentido.
  lectura: string | null
  items: ItemDashboard[]
}

const MAS_SINTOMAS = 'Un número más alto indica más síntomas.'

const CONOCIDOS: Record<string, { titulo: string; lectura: string | null }> = {
  PULSO: { titulo: 'Pulso semanal', lectura: null },
  WHO5: { titulo: 'WHO-5 · Bienestar', lectura: 'Un número más alto es mejor.' },
  PHQ8: { titulo: 'PHQ-8 · Síntomas depresivos', lectura: MAS_SINTOMAS },
  GAD7: { titulo: 'GAD-7 · Ansiedad', lectura: MAS_SINTOMAS },
}

export function agruparPorCuestionario(items: ItemDashboard[]): GrupoCuestionario[] {
  const grupos = new Map<string | null, GrupoCuestionario>()
  for (const item of items) {
    const codigo = item.cuestionario ?? null
    let grupo = grupos.get(codigo)
    if (!grupo) {
      const conocido = codigo === null ? null : CONOCIDOS[codigo]
      grupo = { codigo, titulo: conocido?.titulo ?? codigo, lectura: conocido?.lectura ?? null, items: [] }
      grupos.set(codigo, grupo)
    }
    grupo.items.push(item)
  }
  return [...grupos.values()]
}
