// El diagrama del login: las respuestas viajan por una pista, frenan en la compuerta de "ruido" y una
// de cada cuatro cambia de valor ahí. Todo es determinista, así que se dibuja igual en cualquier máquina.

// Pseudoaleatorio estable en [0, 1) a partir de dos enteros.
export function stableRandom(a: number, b: number): number {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return x - Math.floor(x)
}

export const FLIP_SHARE = 0.25

// Indica si el punto `id` cambia de valor en la vuelta `lap` (lo hace aproximadamente FLIP_SHARE de ellos).
export function isFlipped(id: number, lap: number): boolean {
  return stableRandom(id, lap + 17) < FLIP_SHARE
}

// Posición a lo largo de una pista del ancho dado para un avance u en [0, 1]. Estrictamente creciente, lenta en los
// extremos y en la compuerta (u = 0.5), rápida entre medias, para que los puntos parezcan colarse por ella.
export function trackX(u: number, width: number): number {
  return width * (u - 0.045 * Math.sin(4 * Math.PI * u))
}

// Lo que hace el panel con la proporción ruidosa: con probabilidad de verdad p = 1 - FLIP_SHARE, una proporción observada o de
// "sí" proviene de una proporción real (o - (1 - p)) / (2p - 1). Se limita a [0, 1].
export function debias(observed: number, flipShare = FLIP_SHARE): number {
  const p = 1 - flipShare
  return Math.min(1, Math.max(0, (observed - (1 - p)) / (2 * p - 1)))
}

// Proporción esperada de "sí" tras el ruido, en promedio: la verdad se mantiene con probabilidad 1 - FLIP_SHARE.
export function expectedObserved(real: number, flipShare = FLIP_SHARE): number {
  return real * (1 - flipShare) + (1 - real) * flipShare
}

// Indica si el punto `id` respondió de verdad "sí", repartido para que cualquier tramo de ids consecutivos tenga cerca de `share` de ellos
// (un sorteo aleatorio simple sobre 64 puntos puede fallar por varios puntos).
export function isYes(id: number, share = 0.65): boolean {
  const v = id * 0.7548776662 + 0.13
  return v - Math.floor(v) < share
}
