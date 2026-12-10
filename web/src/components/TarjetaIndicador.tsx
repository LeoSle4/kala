import type { ItemDashboard } from '../api/tipos'
import { N_MINIMO } from '../api/tipos'
import { Medidor } from './Medidor'
import { MedidorSegmentos } from './MedidorSegmentos'
import './TarjetaIndicador.css'

// Coma decimal, como en el resto de los textos del producto.
const dec = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',')
const pct = (n: number) => `${Math.round(n)} %`
const redondea = (n: number) => Math.round(n * 10) / 10

interface Props {
  item: ItemDashboard
  total: number
  retardo: number
}

// Cualquier indicador que no sea el principal: un promedio en su escala, o un grupo que aún no llega al mínimo.
export function TarjetaIndicador({ item, total, retardo }: Props) {
  const titulo = (
    <>
      <h2>{item.tema}</h2>
      {item.texto && <p className="t-pregunta">{item.texto}</p>}
    </>
  )
  const margen = item.margenError95
  if (margen !== null && item.mediaEstimada !== null) {
    const min = item.valorMin ?? 0
    const max = item.valorMax ?? Math.max(Math.ceil(item.mediaEstimada + margen), 5)
    const lo = redondea(Math.max(min, item.mediaEstimada - margen))
    const hi = redondea(Math.min(max, item.mediaEstimada + margen))
    return (
      <article className="tarjeta eleva sube">
        {titulo}
        <p className="t-valor">{dec(item.mediaEstimada)} <small>de {max}</small></p>
        <Medidor escala={{ min, max }} paso={1} intervalo={{ estimate: item.mediaEstimada, lo, hi }} formato={dec} retardo={retardo} />
        <p className="t-nota">Entre {dec(lo)} y {dec(hi)} con {total} respuestas. Más respuestas, menos margen.</p>
      </article>
    )
  }
  if (margen !== null && item.proporcionEstimada !== null) {
    const est = item.proporcionEstimada * 100
    return (
      <article className="tarjeta eleva sube">
        {titulo}
        <p className="t-valor">{pct(est)} <small>dijo que sí</small></p>
        <Medidor
          escala={{ min: 0, max: 100 }} paso={10} formato={pct} retardo={retardo}
          intervalo={{ estimate: est, lo: Math.max(0, est - margen * 100), hi: Math.min(100, est + margen * 100) }}
        />
        <p className="t-nota">Con {total} respuestas. Más respuestas, menos margen.</p>
      </article>
    )
  }
  // El conteo propio del ítem cuando el servidor lo envía; si no, el total del equipo, que solo es una medida justa cuando
  // todo el equipo está bajo el mínimo. Sin ninguno de los dos decimos que el ítem no llegó y no inventamos ningún número.
  const propias = item.respuestas ?? (total < N_MINIMO ? total : null)
  return (
    <article className="tarjeta hatch sube">
      {titulo}
      <p className="t-valor apagado">Sin resultado</p>
      {propias !== null && <MedidorSegmentos tengo={propias} minimo={N_MINIMO} />}
      <p className="t-nota">
        {propias !== null
          ? `${Math.max(0, N_MINIMO - propias)} respuestas para llegar al mínimo. Con menos de ${N_MINIMO} no se publica nada.`
          : `Este indicador todavía no llegó al mínimo de ${N_MINIMO} respuestas. Con menos no se publica nada.`}
      </p>
    </article>
  )
}
