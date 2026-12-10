// Geometría pura del medidor de incertidumbre: todos los números que necesita el dibujo, sin DOM.

export interface Scale {
  min: number
  max: number
}

export interface Interval {
  estimate: number
  lo: number
  hi: number
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

// Posición de un valor en su escala, de 0 a 100, limitada a la pista.
export function percentOf(value: number, scale: Scale): number {
  return ((clamp(value, scale.min, scale.max) - scale.min) / (scale.max - scale.min)) * 100
}

export interface BandGeometry {
  left: number
  width: number
  estimate: number
  haloLeft: number
  haloWidth: number
}

// La banda queda exactamente sobre el intervalo; el halo es la misma forma un poco más ancha, simétrica a su alrededor
// y nunca pasa de los extremos de la pista.
export function bandGeometry(interval: Interval, scale: Scale, halo = 3): BandGeometry {
  const left = percentOf(interval.lo, scale)
  const right = percentOf(interval.hi, scale)
  const pad = Math.min(halo, left, 100 - right)
  return {
    left,
    width: right - left,
    estimate: percentOf(interval.estimate, scale),
    haloLeft: left - pad,
    haloWidth: right - left + 2 * pad,
  }
}

// Solo ilustrativo: la mitad del ancho de un intervalo de 95 % se reduce con la raíz cuadrada del tamaño de muestra.
export function simulateInterval(base: { estimate: number; half: number }, n0: number, n: number): Interval {
  if (!(n > 0) || !(n0 > 0)) throw new RangeError('n debe ser positiva')
  const half = base.half * Math.sqrt(n0 / n)
  return {
    estimate: base.estimate,
    lo: clamp(Math.round(base.estimate - half), 0, 100),
    hi: clamp(Math.round(base.estimate + half), 0, 100),
  }
}

export interface WeekRow {
  resultado: 'OK' | 'DATOS_INSUFICIENTES'
  totalRespuestas: number
}

// La tarjeta de la semana: cuántos equipos tienen resultado del total de equipos, y las respuestas de los que se cargaron.
export function summarizeWeek(rows: Array<WeekRow | null | undefined>) {
  const loaded = rows.filter((r): r is WeekRow => Boolean(r))
  return {
    conResultado: loaded.filter((r) => r.resultado === 'OK').length,
    total: rows.length,
    respuestas: loaded.reduce((sum, r) => sum + r.totalRespuestas, 0),
  }
}
