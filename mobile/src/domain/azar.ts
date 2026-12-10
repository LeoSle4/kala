import * as Crypto from 'expo-crypto'
import type { Uniforme } from './ldp'

// Uniforme criptográficamente segura en [0, 1) con 53 bits de precisión. Math.random nunca se usa para el ruido de privacidad.
export const uniformeSeguro: Uniforme = () => {
  const [alto, bajo] = Crypto.getRandomValues(new Uint32Array(2))
  return ((alto >>> 5) * 67108864 + (bajo >>> 6)) / 9007199254740992
}
