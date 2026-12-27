import { useMemo, useRef, useState } from 'react'
import { usarEstadoBoveda } from '../../estado/estadoBoveda'
import { usarEstadoNavegacion } from '../../estado/estadoNavegacion'
import { usarEstadoVisualizador } from '../../estado/estadoVisualizador'
import { construirIslaDeContenidos, type ArchivoIsla } from '../../utilidades/islaDeContenidos'
import { ControlesIsla } from '../animacion/ControlesIsla'
import { LienzoIsla, type AccionesIsla } from '../animacion/LienzoIsla'

function prefiereMovimientoReducido(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** Sección «Animación de contenidos»: isla low-poly que representa la bóveda. */
export function SeccionAnimacionContenidos() {
  const rutaBoveda = usarEstadoBoveda((estado) => estado.rutaBoveda)
  const arbol = usarEstadoBoveda((estado) => estado.arbol)
  const abrirArchivo = usarEstadoVisualizador((estado) => estado.abrirArchivo)
  const cambiarSeccion = usarEstadoNavegacion((estado) => estado.cambiarSeccion)
  const [pausada, setPausada] = useState(prefiereMovimientoReducido)
  const [listaVisible, setListaVisible] = useState(false)
  const accionesRef = useRef<AccionesIsla | null>(null)
  const isla = useMemo(() => construirIslaDeContenidos(arbol), [arbol])

  const abrirArchivoDeIsla = (archivo: ArchivoIsla) => {
    abrirArchivo({ ruta: archivo.ruta, nombre: archivo.nombre })
    cambiarSeccion('visualizador')
  }

  if (!rutaBoveda) {
    return (
      <section
        id="contenidoPrincipal"
        className="seccionAnimacion"
        aria-label="Animación de contenidos"
        tabIndex={-1}
      >
        <p className="mensajePanel">Abre una bóveda para ver la isla de sus contenidos.</p>
      </section>
    )
  }

  if (arbol.length === 0) {
    return (
      <section
        id="contenidoPrincipal"
        className="seccionAnimacion"
        aria-label="Animación de contenidos"
        tabIndex={-1}
      >
        <p className="mensajePanel">
          La bóveda está vacía. Añade archivos a la carpeta y vuelve a esta sección para ver su
          isla.
        </p>
      </section>
    )
  }

  return (
    <section
      id="contenidoPrincipal"
      className="seccionAnimacion"
      aria-label="Animación de contenidos"
      tabIndex={-1}
    >
      <div className="contenedorAnimacion">
        <div className="escenaAnimacion">
          <LienzoIsla
            ref={accionesRef}
            isla={isla}
            pausada={pausada}
            onAbrirArchivo={abrirArchivoDeIsla}
          />
          {isla.archivosOmitidos > 0 && (
            <p className="avisoLimiteIsla">
              La isla dibuja {isla.archivos.length} de {isla.totalArchivos} archivos para mantener
              la fluidez. La lista incluye todos.
            </p>
          )}
          <ControlesIsla
            accionesRef={accionesRef}
            pausada={pausada}
            onAlternarPausa={() => setPausada((valor) => !valor)}
            listaVisible={listaVisible}
            onAlternarLista={() => setListaVisible((valor) => !valor)}
          />
          <p className="ayudaIsla">
            Arrastra para girar, usa la rueda para acercar y Mayús + arrastrar (o el botón derecho)
            para desplazar. Pasa el ratón por un árbol o usa la lista para abrir un archivo.
          </p>
        </div>

        {listaVisible && (
          <aside
            id="listaAccesibleIsla"
            className="listaAccesibleIsla"
            aria-label="Zonas y archivos de la bóveda"
          >
            <h2 className="tituloListaIsla">Zonas y archivos ({isla.totalArchivos})</h2>
            {isla.zonas.length === 0 ? (
              <p className="mensajeListaIsla">
                Esta bóveda no tiene archivos ni carpetas que mostrar.
              </p>
            ) : (
              isla.zonas.map((zona) => (
                <section
                  key={zona.id}
                  className="grupoListaIsla"
                  aria-label={`Zona ${zona.nombre}`}
                >
                  <h3>
                    {zona.nombre}{' '}
                    <span className="contadorZonaIsla">
                      ({zona.numeroArchivos} {zona.numeroArchivos === 1 ? 'archivo' : 'archivos'})
                    </span>
                  </h3>
                  {zona.archivos.length === 0 ? (
                    <p className="mensajeZonaVacia">Carpeta vacía.</p>
                  ) : (
                    <ul className="listaArchivosIsla">
                      {zona.archivos.map((archivo) => (
                        <li key={archivo.ruta}>
                          <button
                            type="button"
                            className="botonArchivoIsla"
                            onClick={() => abrirArchivoDeIsla(archivo)}
                            title={archivo.ruta}
                          >
                            <span
                              className="puntoTipoIsla"
                              data-tipo={archivo.tipo}
                              aria-hidden="true"
                            />
                            <span className="nombreArchivoListaIsla">{archivo.nombre}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))
            )}
          </aside>
        )}
      </div>
    </section>
  )
}
