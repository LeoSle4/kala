// Privacidad diferencial local en el dispositivo. El servidor nunca ve una respuesta cruda: solo recibe lo que devuelven estas
// funciones. La matemática replica la del backend (mecanismos RandomizedResponse y Laplace).

export interface EscalaItem {
  valorMin: number
  valorMax: number
}

export interface ItemPendiente {
  itemId: number
  configuracionLdpId: number
  mecanismo: 'RANDOMIZED_RESPONSE' | 'LAPLACE' | string
  probabilidadVerdad: number | null
  epsilon: number | null
  escala: EscalaItem
}

export interface EnvioItem {
  itemId: number
  configuracionLdpId: number
  respuestaRuidosa?: boolean
  valorRuidoso?: number
}

// Una fuente de números uniformes en [0, 1). En producción debe ser criptográficamente segura.
export type Uniforme = () => number

// Randomized Response: envía la verdad con probabilidad p y lo contrario con 1 - p. epsilon = ln(p / (1 - p)).
export function aleatorizarRespuesta(verdad: boolean, p: number, uniforme: Uniforme): boolean {
  if (!(p > 0.5 && p < 1)) {
    throw new RangeError('p debe ser mayor que 0.5 y menor que 1')
  }
  return uniforme() < p ? verdad : !verdad
}

// Laplace(0, escala) por CDF inversa. Se fuerza el intervalo abierto para que el logaritmo nunca reciba 0.
export function ruidoLaplace(escala: number, uniforme: Uniforme): number {
  if (!(escala > 0) || !Number.isFinite(escala)) {
    throw new RangeError('La escala del ruido debe ser positiva')
  }
  let x = uniforme() - 0.5
  const limite = 0.5 - Number.EPSILON
  if (x > limite) x = limite
  if (x < -limite) x = -limite
  return -escala * Math.sign(x || 1) * Math.log(1 - 2 * Math.abs(x))
}

// Mecanismo de Laplace: valor + Lap(delta / epsilon), con delta = max - min. Nunca se recorta: el servidor espera el ruido sin tocar.
export function valorLaplace(valor: number, min: number, max: number, epsilon: number, uniforme: Uniforme): number {
  return valor + ruidoLaplace((max - min) / epsilon, uniforme)
}

// Convierte una respuesta real en lo único que puede salir del teléfono.
export function perturbarItem(item: ItemPendiente, valor: number, uniforme: Uniforme): EnvioItem {
  const { valorMin, valorMax } = item.escala
  if (!Number.isFinite(valor) || valor < valorMin || valor > valorMax) {
    throw new RangeError('La respuesta está fuera de la escala del ítem')
  }
  const base = { itemId: item.itemId, configuracionLdpId: item.configuracionLdpId }
  if (item.mecanismo === 'RANDOMIZED_RESPONSE') {
    if (item.probabilidadVerdad === null) throw new Error('El ítem no trae probabilidadVerdad')
    // "Sí" es el extremo alto de la escala, ya que el servidor cuenta las respuestas verdaderas como 1.
    return { ...base, respuestaRuidosa: aleatorizarRespuesta(valor === valorMax, item.probabilidadVerdad, uniforme) }
  }
  if (item.mecanismo === 'LAPLACE') {
    if (item.epsilon === null || !(item.epsilon > 0)) throw new Error('El ítem no trae epsilon')
    return { ...base, valorRuidoso: valorLaplace(valor, valorMin, valorMax, item.epsilon, uniforme) }
  }
  throw new Error(`Mecanismo desconocido: ${item.mecanismo}`)
}
