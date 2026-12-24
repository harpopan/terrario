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
import { BarraDeSecciones } from './componentes/navegacion/BarraDeSecciones'
import { GestorDeAtajos } from './componentes/atajos/GestorDeAtajos'
import { SeccionAnimacionContenidos } from './componentes/secciones/SeccionAnimacionContenidos'
import { SeccionGuiaDeUso } from './componentes/secciones/SeccionGuiaDeUso'
import { SeccionSobre } from './componentes/secciones/SeccionSobre'
import { usarEstadoVisualizador } from './estado/estadoVisualizador'
import { usarEstadoNavegacion } from './estado/estadoNavegacion'
import { marcarArrastreDeArchivo } from './utilidades/arrastreDeArchivos'
import { NOMBRE_HERRAMIENTA_DADOS, claveDePestanaHerramienta } from './utilidades/pestanas'
import type { DatosArrastre, DatosDestinoTarjeta } from './tipos/visualizador'

/** Texto que se muestra junto al puntero mientras se arrastra un archivo, una pestaña o una herramienta. */
function etiquetaDeArrastre(datos: DatosArrastre): string {
  if (datos.tipo === 'archivo') {
    return datos.contenido.nombre
  }
  if (datos.tipo === 'pestana') {
    return datos.nombre
  }
  return NOMBRE_HERRAMIENTA_DADOS
}

/// Componente principal de Terrario.
/// La cabecera contiene el botón de barra lateral, el título, la navegación entre
/// secciones y las acciones; el área de contenido muestra la sección activa.
function App() {
  const seccionActiva = usarEstadoNavegacion((estado) => estado.seccionActiva)
  const barraLateralVisible = usarEstadoVisualizador((estado) => estado.barraLateralVisible)
  const abrirArchivoEnTarjeta = usarEstadoVisualizador((estado) => estado.abrirArchivoEnTarjeta)
  const moverPestana = usarEstadoVisualizador((estado) => estado.moverPestana)
  const abrirHerramientaEnTarjeta = usarEstadoVisualizador(
    (estado) => estado.abrirHerramientaEnTarjeta,
  )
  const [etiquetaArrastrada, setEtiquetaArrastrada] = useState<string | null>(null)
  const sensores = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const manejarInicioArrastre = (evento: DragStartEvent) => {
    const datos = evento.active.data.current as DatosArrastre | undefined
    if (!datos) {
      return
    }
    setEtiquetaArrastrada(etiquetaDeArrastre(datos))
  }

  const manejarFinArrastre = (evento: DragEndEvent) => {
    const datosActivos = evento.active.data.current as DatosArrastre | undefined
    const datosDestino = evento.over?.data.current as DatosDestinoTarjeta | undefined
    if (datosActivos?.tipo === 'archivo') {
      marcarArrastreDeArchivo(datosActivos.contenido.ruta)
    } else if (datosActivos?.tipo === 'herramienta') {
      marcarArrastreDeArchivo(claveDePestanaHerramienta(datosActivos.herramienta))
    }
    setEtiquetaArrastrada(null)
    if (!datosActivos || !datosDestino || datosDestino.tipo !== 'tarjeta') {
      return
    }
    if (datosActivos.tipo === 'archivo') {
      abrirArchivoEnTarjeta(datosDestino.idTarjeta, datosActivos.contenido)
    } else if (datosActivos.tipo === 'pestana') {
      moverPestana(datosActivos.idTarjeta, datosDestino.idTarjeta, datosActivos.clave)
    } else {
      abrirHerramientaEnTarjeta(datosDestino.idTarjeta, datosActivos.herramienta)
    }
  }

  return (
    <main className="aplicacion" aria-label="Terrario">
      <a className="enlaceSaltarContenido" href="#contenidoPrincipal">
        Saltar al contenido
      </a>
      <GestorDeAtajos />
      <header className="cabeceraAplicacion">
        <div className="cabeceraIzquierda">
          {seccionActiva === 'visualizador' && <BotonBarraLateral />}
          <span className="tituloAplicacion">Terrario</span>
          <img className="iconoAplicacionCabecera" src="/favicon.png" alt="" aria-hidden="true" />
        </div>
        <BarraDeSecciones />
        <div className="cabeceraAcciones">
          <BotonAbrirBoveda />
          <BotonTema />
        </div>
      </header>
      {seccionActiva === 'visualizador' && (
        <DndContext
          sensors={sensores}
          collisionDetection={pointerWithin}
          onDragStart={manejarInicioArrastre}
          onDragEnd={manejarFinArrastre}
          onDragCancel={() => setEtiquetaArrastrada(null)}
        >
          <section
            id="contenidoPrincipal"
            className="contenidoAplicacion"
            aria-label="Panel de trabajo"
            tabIndex={-1}
          >
            {barraLateralVisible && <BarraLateral />}
            <PanelVisualizador />
          </section>
          <DragOverlay dropAnimation={null}>
            {etiquetaArrastrada && <div className="vistaArrastre">{etiquetaArrastrada}</div>}
          </DragOverlay>
        </DndContext>
      )}
      {seccionActiva === 'guiaDeUso' && <SeccionGuiaDeUso />}
      {seccionActiva === 'animacionContenidos' && <SeccionAnimacionContenidos />}
      {seccionActiva === 'sobre' && <SeccionSobre />}
    </main>
  )
}

export default App
