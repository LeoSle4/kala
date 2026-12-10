import { describe, expect, it } from 'vitest'
import type { ItemDashboard } from '../api/tipos'
import { agruparPorCuestionario } from './cuestionarios'

const item = (itemId: number, cuestionario?: string): ItemDashboard => ({
  itemId, tema: 'Interés', proporcionEstimada: null, margenError95: null, mediaEstimada: null, cuestionario,
})

describe('agruparPorCuestionario', () => {
  it('keeps each questionnaire together, in order of first appearance', () => {
    const grupos = agruparPorCuestionario([item(1, 'WHO5'), item(2, 'PHQ8'), item(3, 'WHO5')])

    expect(grupos.map((g) => g.codigo)).toEqual(['WHO5', 'PHQ8'])
    expect(grupos[0].items.map((i) => i.itemId)).toEqual([1, 3])
  })

  it('says which direction is good for each known questionnaire', () => {
    const [who, phq, gad] = agruparPorCuestionario([item(1, 'WHO5'), item(2, 'PHQ8'), item(3, 'GAD7')])

    expect(who.titulo).toBe('WHO-5 · Bienestar')
    expect(who.lectura).toBe('Un número más alto es mejor.')
    expect(phq.lectura).toBe('Un número más alto indica más síntomas.')
    expect(gad.lectura).toBe('Un número más alto indica más síntomas.')
  })

  it('falls back to the code for a questionnaire it does not know', () => {
    const [grupo] = agruparPorCuestionario([item(1, 'NUEVO')])

    expect(grupo).toMatchObject({ titulo: 'NUEVO', lectura: null })
  })

  it('returns one untitled group when the server does not send the questionnaire', () => {
    const grupos = agruparPorCuestionario([item(1), item(2)])

    expect(grupos).toHaveLength(1)
    expect(grupos[0]).toMatchObject({ titulo: null, lectura: null })
    expect(grupos[0].items).toHaveLength(2)
  })

  it('returns no groups without items', () => {
    expect(agruparPorCuestionario([])).toEqual([])
  })
})
