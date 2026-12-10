import { bandGeometry, percentOf, type Interval, type Scale } from '../lib/gauge'
import './Medidor.css'

interface Props {
  escala: Scale
  paso: number
  intervalo: Interval
  formato: (n: number) => string
  // Retraso en ms antes de que se abra la banda, para que varios medidores en una pantalla no se abran a la vez.
  retardo?: number
  // Es verdadero mientras se simula el intervalo: la banda se desliza en vez de abrirse de nuevo.
  desliza?: boolean
}

// Un solo instrumento para todos los indicadores: una escala, una banda simétrica para el intervalo de 95 %, corchetes con sus
// valores y la estimación. Al pasar el cursor o enfocarlo se explica qué significa la banda.
export function Medidor({ escala, paso, intervalo, formato, retardo = 0, desliza = false }: Props) {
  const g = bandGeometry(intervalo, escala)
  const marcas = Math.round((escala.max - escala.min) / paso)
  const medio = (escala.min + escala.max) / 2
  const centro = g.left + g.width / 2
  return (
    <div
      className={`medidor${desliza ? ' desliza' : ''}`}
      tabIndex={0}
      role="img"
      aria-label={`Estimación ${formato(intervalo.estimate)}. El valor real puede estar entre ${formato(intervalo.lo)} y ${formato(intervalo.hi)}.`}
      style={{ '--bd': `${retardo}ms` } as React.CSSProperties}
    >
      <div className="m-eje" />
      {Array.from({ length: marcas + 1 }, (_, i) => {
        const mayor = i === 0 || i === marcas || i === Math.round(marcas / 2)
        return <i key={i} className={`m-marca${mayor ? ' mayor' : ''}`} style={{ left: `${(i / marcas) * 100}%` }} />
      })}
      <div className="m-banda halo" style={{ left: `${g.haloLeft}%`, width: `${g.haloWidth}%` }} />
      <div className="m-banda nucleo" style={{ left: `${g.left}%`, width: `${g.width}%` }} />
      <i className="m-corchete" style={{ left: `${g.left}%` }} />
      <i className="m-corchete" style={{ left: `${g.left + g.width}%` }} />
      <span className="m-valor" style={{ left: `${g.left}%` }}>{formato(intervalo.lo)}</span>
      <span className="m-valor" style={{ left: `${g.left + g.width}%` }}>{formato(intervalo.hi)}</span>
      <div className="m-estimado" style={{ left: `${g.estimate}%` }} />
      <span className="m-etiqueta inicio" style={{ left: 0 }}>{formato(escala.min)}</span>
      <span className="m-etiqueta" style={{ left: `${percentOf(medio, escala)}%` }}>{formato(medio)}</span>
      <span className="m-etiqueta fin" style={{ left: '100%' }}>{formato(escala.max)}</span>
      <div className="m-pista" style={{ left: `${centro}%` }}>El valor real puede estar en cualquier punto de esta banda</div>
    </div>
  )
}
