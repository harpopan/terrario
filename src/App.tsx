import { BarraLateral } from './componentes/barraLateral/BarraLateral'
import { BotonBarraLateral } from './componentes/barraLateral/BotonBarraLateral'
import { BotonAbrirBoveda } from './componentes/boveda/BotonAbrirBoveda'
import { PanelVisualizador } from './componentes/panelVisualizador/PanelVisualizador'
import { BotonTema } from './componentes/tema/BotonTema'
import { usarEstadoVisualizador } from './estado/estadoVisualizador'

/// Componente principal de Terrario.
/// La cabecera contiene el botón de barra lateral, el título y las acciones;
/// el contenido agrupa la barra lateral y el panel visualizador.
function App() {
  const barraLateralVisible = usarEstadoVisualizador((estado) => estado.barraLateralVisible)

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
      <section className="contenidoAplicacion" aria-label="Panel de trabajo">
        {barraLateralVisible && <BarraLateral />}
        <PanelVisualizador />
      </section>
    </main>
  )
}

export default App
