import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { BarraLateral } from './componentes/barraLateral/BarraLateral'
import { BotonBarraLateral } from './componentes/barraLateral/BotonBarraLateral'
import { BotonAbrirBoveda } from './componentes/boveda/BotonAbrirBoveda'
import { PanelVisualizador } from './componentes/panelVisualizador/PanelVisualizador'
import { BotonTema } from './componentes/tema/BotonTema'
import { usarEstadoVisualizador } from './estado/estadoVisualizador'
import { marcarArrastreDeArchivo } from './utilidades/arrastreDeArchivos'
import type { ContenidoAbierto, DatosArrastre, DatosDestinoTarjeta } from './tipos/visualizador'

/// Componente principal de Terrario.
/// La cabecera contiene el botón de barra lateral, el título y las acciones;
/// el contenido agrupa la barra lateral y el panel visualizador dentro del
/// contexto de arrastrar y soltar.
function App() {
  const barraLateralVisible = usarEstadoVisualizador((estado) => estado.barraLateralVisible)
  const abrirArchivoEnTarjeta = usarEstadoVisualizador((estado) => estado.abrirArchivoEnTarjeta)
  const moverPestana = usarEstadoVisualizador((estado) => estado.moverPestana)
  const [contenidoArrastrado, setContenidoArrastrado] = useState<ContenidoAbierto | null>(null)
  const sensores = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const manejarInicioArrastre = (evento: DragStartEvent) => {
    const datos = evento.active.data.current as DatosArrastre | undefined
    if (!datos) {
      return
    }
    setContenidoArrastrado(datos.contenido)
  }

  const manejarFinArrastre = (evento: DragEndEvent) => {
    const datosActivos = evento.active.data.current as DatosArrastre | undefined
    const datosDestino = evento.over?.data.current as DatosDestinoTarjeta | undefined
    if (datosActivos?.tipo === 'archivo') {
      marcarArrastreDeArchivo(datosActivos.contenido.ruta)
    }
    setContenidoArrastrado(null)
    if (!datosActivos || !datosDestino || datosDestino.tipo !== 'tarjeta') {
      return
    }
    if (datosActivos.tipo === 'archivo') {
      abrirArchivoEnTarjeta(datosDestino.idTarjeta, datosActivos.contenido)
    } else {
      moverPestana(datosActivos.idTarjeta, datosDestino.idTarjeta, datosActivos.contenido.ruta)
    }
  }

  return (
    <main className="aplicacion" aria-label="Terrario">
      <header className="cabeceraAplicacion">
        <div className="cabeceraIzquierda">
          <BotonBarraLateral />
          <span className="tituloAplicacion">Terrario</span>
        </div>
        <div className="cabeceraAcciones">
          <BotonAbrirBoveda />
          <BotonTema />
        </div>
      </header>
      <DndContext
        sensors={sensores}
        collisionDetection={pointerWithin}
        onDragStart={manejarInicioArrastre}
        onDragEnd={manejarFinArrastre}
        onDragCancel={() => setContenidoArrastrado(null)}
      >
        <section className="contenidoAplicacion" aria-label="Panel de trabajo">
          {barraLateralVisible && <BarraLateral />}
          <PanelVisualizador />
        </section>
        <DragOverlay dropAnimation={null}>
          {contenidoArrastrado && <div className="vistaArrastre">{contenidoArrastrado.nombre}</div>}
        </DragOverlay>
      </DndContext>
    </main>
  )
}

export default App
