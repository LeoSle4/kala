// "1 pregunta", "7 preguntas": el sustantivo concuerda con el número.
export function cantidad(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`
}
