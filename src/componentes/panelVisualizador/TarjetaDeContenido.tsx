import { useDroppable } from '@dnd-kit/core'
import type { DatosDestinoTarjeta, TarjetaVisualizador } from '../../tipos/visualizador'
import { usarEstadoVisualizador } from '../../estado/estadoVisualizador'
import { claveDePestana, nombreDePestana } from '../../utilidades/pestanas'
import { PestanasDeContenido } from './PestañasDeContenido'
import { VisorContenido } from './visores/VisorContenido'
import { VisorDados } from './visores/VisorDados'

interface PropiedadesTarjetaDeContenido {
  tarjeta: TarjetaVisualizador
}

/** Tarjeta de la rejilla: pestañas arriba y visor del contenido activo debajo. */
export function TarjetaDeContenido({ tarjeta }: PropiedadesTarjetaDeContenido) {
  const tarjetaActivaId = usarEstadoVisualizador((estado) => estado.tarjetaActivaId)
  const activarTarjeta = usarEstadoVisualizador((estado) => estado.activarTarjeta)
  const datosDestino: DatosDestinoTarjeta = { tipo: 'tarjeta', idTarjeta: tarjeta.id }
  const { setNodeRef, isOver } = useDroppable({
    id: `tarjeta:${tarjeta.id}`,
    data: datosDestino,
  })

  const pestanaActiva =
    tarjeta.pestanas.find((pestana) => claveDePestana(pestana) === tarjeta.pestanaActiva) ?? null
  const clases = [
    'tarjetaContenido',
    tarjetaActivaId === tarjeta.id ? 'tarjetaActiva' : '',
    isOver ? 'tarjetaRecibiendo' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section
      ref={setNodeRef}
      className={clases}
      aria-label={
        pestanaActiva
          ? `Tarjeta de contenido: ${nombreDePestana(pestanaActiva)}`
          : 'Tarjeta de contenido vacía'
      }
      onPointerDown={() => activarTarjeta(tarjeta.id)}
    >
      {tarjeta.pestanas.length > 0 && <PestanasDeContenido tarjeta={tarjeta} />}
      <div className="cuerpoTarjeta">
        {pestanaActiva ? (
          pestanaActiva.tipo === 'archivo' ? (
            <VisorContenido key={pestanaActiva.ruta} contenido={pestanaActiva} />
          ) : (
            <VisorDados
              key={claveDePestana(pestanaActiva)}
              tarjetaId={tarjeta.id}
              pestana={pestanaActiva}
            />
          )
        ) : (
          <p className="marcadorTarjeta">
            Arrastra aquí un archivo o haz clic en uno de la barra lateral.
          </p>
        )}
      </div>
    </section>
  )
}
