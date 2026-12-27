import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type PointerEvent as EventoPuntero,
} from 'react'
import { usarEstadoTemas } from '../../estado/estadoTemas'
import {
  construirColoresEscena,
  leerPaletaIsla,
  rgbACss,
  type ColoresEscena,
  type PaletaIsla,
} from '../../utilidades/coloresTema'
import {
  LIMITES_CAMARA_ISLA,
  VELOCIDAD_ROTACION_ISLA,
  construirEscenaIsla,
  crearCamaraInicial,
  crearProyeccion,
  limitar,
  proyectarPunto,
  type CamaraIsla,
  type ProyeccionCamara,
  type PuntoProyectado,
  type Vector3,
} from '../../utilidades/geometriaIsla'
import type { ArchivoIsla, IslaContenidos } from '../../utilidades/islaDeContenidos'

/** Acciones de cámara que los controles pueden pedir al lienzo. */
export interface AccionesIsla {
  acercar: () => void
  alejar: () => void
  restablecerVista: () => void
  restablecerEncuadre: () => void
}

interface PropiedadesLienzoIsla {
  isla: IslaContenidos
  pausada: boolean
  onAbrirArchivo: (archivo: ArchivoIsla) => void
}

interface ArbolProyectadoRef {
  archivo: ArchivoIsla
  x: number
  y: number
  radio: number
  profundidad: number
}

interface ArbolProyectado extends ArbolProyectadoRef {
  indice: number
  proyecciones: PuntoProyectado[]
}

interface ArrastrePuntero {
  tipo: 'girar' | 'desplazar'
  idPuntero: number
  ultimaX: number
  ultimaY: number
  movido: number
  boton: number
}

interface CaraDibujable {
  puntos: PuntoProyectado[]
  color: string
  profundidad: number
}

function arbolMasCercanoBajoElPuntero(
  arboles: ArbolProyectadoRef[],
  x: number,
  y: number,
): ArbolProyectadoRef | null {
  let mejor: ArbolProyectadoRef | null = null
  for (const arbol of arboles) {
    const diferenciaX = x - arbol.x
    const diferenciaY = y - arbol.y
    const radioTocado = Math.max(arbol.radio, 6) + 3
    if (
      diferenciaX * diferenciaX + diferenciaY * diferenciaY <= radioTocado * radioTocado &&
      (!mejor || arbol.profundidad < mejor.profundidad)
    ) {
      mejor = arbol
    }
  }
  return mejor
}

function dibujarDisco(
  contexto: CanvasRenderingContext2D,
  vertices: Vector3[],
  proyeccion: ProyeccionCamara,
  color: string,
): void {
  if (vertices.length < 3) {
    return
  }
  contexto.beginPath()
  vertices.forEach((vertice, indice) => {
    const punto = proyectarPunto(vertice, proyeccion)
    if (indice === 0) {
      contexto.moveTo(punto.x, punto.y)
    } else {
      contexto.lineTo(punto.x, punto.y)
    }
  })
  contexto.closePath()
  contexto.fillStyle = color
  contexto.fill()
}

/** Lienzo de la isla: cámara, bucle de dibujo, puntero y etiquetas superpuestas. */
export const LienzoIsla = forwardRef<AccionesIsla, PropiedadesLienzoIsla>(function LienzoIsla(
  { isla, pausada, onAbrirArchivo },
  ref,
) {
  const temaActivo = usarEstadoTemas((estado) => estado.temaActivo)
  const temasDisponibles = usarEstadoTemas((estado) => estado.temasDisponibles)
  const [archivoResaltado, setArchivoResaltado] = useState<ArchivoIsla | null>(null)

  const contenedorRef = useRef<HTMLDivElement>(null)
  const lienzoRef = useRef<HTMLCanvasElement>(null)
  const etiquetasZonaRef = useRef<Record<string, HTMLDivElement | null>>({})
  const etiquetaArchivoRef = useRef<HTMLDivElement | null>(null)
  const camaraRef = useRef<CamaraIsla>(crearCamaraInicial())
  const pausadaRef = useRef(pausada)
  const visibleRef = useRef(
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden',
  )
  const fotogramaRef = useRef<number | null>(null)
  const ultimoTiempoRef = useRef(0)
  const paletaRef = useRef<PaletaIsla | null>(null)
  const punteroRef = useRef({ x: 0, y: 0, dentro: false })
  const arrastreRef = useRef<ArrastrePuntero | null>(null)
  const arbolesProyectadosRef = useRef<ArbolProyectadoRef[]>([])
  const rutaResaltadaRef = useRef<string | null>(null)
  const posicionEtiquetaRef = useRef<{ x: number; y: number } | null>(null)
  const onAbrirArchivoRef = useRef(onAbrirArchivo)
  const solicitarPintadoRef = useRef<() => void>(() => {})

  const escena = useMemo(() => construirEscenaIsla(isla), [isla])

  useEffect(() => {
    onAbrirArchivoRef.current = onAbrirArchivo
  }, [onAbrirArchivo])

  useEffect(() => {
    paletaRef.current = leerPaletaIsla()
    solicitarPintadoRef.current()
  }, [temaActivo, temasDisponibles])

  useEffect(() => {
    if (archivoResaltado) {
      solicitarPintadoRef.current()
    }
  }, [archivoResaltado])

  useImperativeHandle(
    ref,
    () => ({
      acercar: () => {
        camaraRef.current.zoom = limitar(
          camaraRef.current.zoom * 1.2,
          LIMITES_CAMARA_ISLA.zoomMin,
          LIMITES_CAMARA_ISLA.zoomMax,
        )
        solicitarPintadoRef.current()
      },
      alejar: () => {
        camaraRef.current.zoom = limitar(
          camaraRef.current.zoom / 1.2,
          LIMITES_CAMARA_ISLA.zoomMin,
          LIMITES_CAMARA_ISLA.zoomMax,
        )
        solicitarPintadoRef.current()
      },
      restablecerVista: () => {
        camaraRef.current = crearCamaraInicial()
        solicitarPintadoRef.current()
      },
      restablecerEncuadre: () => {
        camaraRef.current.zoom = 1
        camaraRef.current.desplazamientoX = 0
        camaraRef.current.desplazamientoY = 0
        solicitarPintadoRef.current()
      },
    }),
    [],
  )
  useEffect(() => {
    const contenedor = contenedorRef.current
    const lienzo = lienzoRef.current
    if (!contenedor || !lienzo) {
      return
    }

    let coloresEscena: ColoresEscena | null = null
    let paletaDeColores: PaletaIsla | null = null

    function obtenerColores(paleta: PaletaIsla): ColoresEscena {
      if (!coloresEscena || paletaDeColores !== paleta) {
        coloresEscena = construirColoresEscena(escena, paleta)
        paletaDeColores = paleta
      }
      return coloresEscena
    }

    function pintar(): void {
      const lienzoActual = lienzoRef.current
      if (!lienzoActual) {
        return
      }
      const ancho = lienzoActual.clientWidth
      const alto = lienzoActual.clientHeight
      if (ancho === 0 || alto === 0) {
        return
      }
      const proporcionPixeles = Math.min(window.devicePixelRatio || 1, 2)
      const anchoPixeles = Math.round(ancho * proporcionPixeles)
      const altoPixeles = Math.round(alto * proporcionPixeles)
      if (lienzoActual.width !== anchoPixeles || lienzoActual.height !== altoPixeles) {
        lienzoActual.width = anchoPixeles
        lienzoActual.height = altoPixeles
      }
      const contexto = lienzoActual.getContext('2d')
      if (!contexto) {
        return
      }
      contexto.setTransform(proporcionPixeles, 0, 0, proporcionPixeles, 0, 0)

      let paleta = paletaRef.current
      if (!paleta) {
        paleta = leerPaletaIsla()
        paletaRef.current = paleta
      }
      const colores = obtenerColores(paleta)
      const proyeccion = crearProyeccion(ancho, alto, camaraRef.current)

      contexto.fillStyle = rgbACss(paleta.fondo)
      contexto.fillRect(0, 0, ancho, alto)

      // Agua: disco exterior y orilla interior con un tono más cercano al color de información.
      dibujarDisco(contexto, escena.agua.exterior, proyeccion, rgbACss(paleta.agua))
      dibujarDisco(contexto, escena.agua.orilla, proyeccion, rgbACss(paleta.aguaClara))

      contexto.lineJoin = 'round'
      contexto.lineWidth = 0.7

      // Terreno: proyección de vértices y caras pintadas de lejos a cerca.
      const terreno = escena.terreno
      const verticesTerrenoProyectados = terreno.vertices.map((vertice) =>
        proyectarPunto(vertice, proyeccion),
      )
      const carasTerrenoOrdenadas = terreno.caras
        .map((cara, indice) => ({
          indice,
          profundidad:
            (verticesTerrenoProyectados[cara.a].profundidad +
              verticesTerrenoProyectados[cara.b].profundidad +
              verticesTerrenoProyectados[cara.c].profundidad) /
            3,
        }))
        .sort((a, b) => b.profundidad - a.profundidad)

      for (const { indice } of carasTerrenoOrdenadas) {
        const cara = terreno.caras[indice]
        const puntoA = verticesTerrenoProyectados[cara.a]
        const puntoB = verticesTerrenoProyectados[cara.b]
        const puntoC = verticesTerrenoProyectados[cara.c]
        contexto.beginPath()
        contexto.moveTo(puntoA.x, puntoA.y)
        contexto.lineTo(puntoB.x, puntoB.y)
        contexto.lineTo(puntoC.x, puntoC.y)
        contexto.closePath()
        contexto.fillStyle = colores.terreno[indice]
        contexto.strokeStyle = colores.terreno[indice]
        contexto.fill()
        contexto.stroke()
      }

      // Árboles: proyección de vértices y datos para el puntero.
      const arbolesProyectados: ArbolProyectado[] = escena.arboles.map((arbol, indice) => {
        const proyecciones = arbol.vertices.map((vertice) => proyectarPunto(vertice, proyeccion))
        const centroCopa = proyectarPunto(arbol.centroCopa, proyeccion)
        const radio =
          (arbol.radioCopa * proyeccion.focal * proyeccion.zoom) / centroCopa.profundidad
        return {
          archivo: arbol.archivo,
          indice,
          proyecciones,
          x: centroCopa.x,
          y: centroCopa.y,
          radio: Math.max(radio, 2),
          profundidad: centroCopa.profundidad,
        }
      })

      const puntero = punteroRef.current
      const resaltado =
        puntero.dentro && !arrastreRef.current
          ? arbolMasCercanoBajoElPuntero(arbolesProyectados, puntero.x, puntero.y)
          : null
      const rutaResaltada = resaltado?.archivo.ruta ?? null
      if (rutaResaltada !== rutaResaltadaRef.current) {
        rutaResaltadaRef.current = rutaResaltada
        setArchivoResaltado(resaltado ? resaltado.archivo : null)
      }
      posicionEtiquetaRef.current = resaltado
        ? { x: resaltado.x, y: resaltado.y - resaltado.radio - 10 }
        : null
      arbolesProyectadosRef.current = arbolesProyectados.map((arbol) => ({
        archivo: arbol.archivo,
        x: arbol.x,
        y: arbol.y,
        radio: arbol.radio,
        profundidad: arbol.profundidad,
      }))

      // Caras de los árboles ordenadas por profundidad (de lejos a cerca).
      const carasArbol: CaraDibujable[] = []
      for (const proyectado of arbolesProyectados) {
        const arbol = escena.arboles[proyectado.indice]
        const coloresArbol = colores.arboles[proyectado.indice]
        const esResaltado = proyectado.archivo.ruta === rutaResaltada
        const coloresCopa = esResaltado ? coloresArbol.copaResaltada : coloresArbol.copa
        const coloresTronco = esResaltado ? coloresArbol.troncoResaltado : coloresArbol.tronco
        arbol.carasCopa.forEach((cara, indiceCara) => {
          const puntoA = proyectado.proyecciones[cara.a]
          const puntoB = proyectado.proyecciones[cara.b]
          const puntoC = proyectado.proyecciones[cara.c]
          carasArbol.push({
            puntos: [puntoA, puntoB, puntoC],
            color: coloresCopa[indiceCara],
            profundidad: (puntoA.profundidad + puntoB.profundidad + puntoC.profundidad) / 3,
          })
        })
        arbol.carasTronco.forEach((cara, indiceCara) => {
          const puntoA = proyectado.proyecciones[cara.a]
          const puntoB = proyectado.proyecciones[cara.b]
          const puntoC = proyectado.proyecciones[cara.c]
          carasArbol.push({
            puntos: [puntoA, puntoB, puntoC],
            color: coloresTronco[indiceCara],
            profundidad: (puntoA.profundidad + puntoB.profundidad + puntoC.profundidad) / 3,
          })
        })
      }
      carasArbol.sort((a, b) => b.profundidad - a.profundidad)
      for (const cara of carasArbol) {
        const [puntoA, puntoB, puntoC] = cara.puntos
        contexto.beginPath()
        contexto.moveTo(puntoA.x, puntoA.y)
        contexto.lineTo(puntoB.x, puntoB.y)
        contexto.lineTo(puntoC.x, puntoC.y)
        contexto.closePath()
        contexto.fillStyle = cara.color
        contexto.strokeStyle = cara.color
        contexto.fill()
        contexto.stroke()
      }

      if (resaltado) {
        contexto.beginPath()
        contexto.arc(resaltado.x, resaltado.y, resaltado.radio + 5, 0, Math.PI * 2)
        contexto.strokeStyle = rgbACss(paleta.resaltado)
        contexto.lineWidth = 1.5
        contexto.stroke()
        contexto.lineWidth = 0.7
      }

      // Etiqueta del archivo resaltado, junto al árbol.
      const etiquetaArchivo = etiquetaArchivoRef.current
      const posicionEtiqueta = posicionEtiquetaRef.current
      if (etiquetaArchivo && posicionEtiqueta) {
        const x = limitar(posicionEtiqueta.x, 16, Math.max(16, ancho - 16))
        const y = limitar(posicionEtiqueta.y, 28, Math.max(28, alto - 8))
        etiquetaArchivo.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`
      }

      // Etiquetas HTML de las zonas.
      for (const zona of escena.zonas) {
        const etiquetaZona = etiquetasZonaRef.current[zona.id]
        if (!etiquetaZona) {
          continue
        }
        const punto = proyectarPunto(zona.ancla, proyeccion)
        etiquetaZona.style.opacity = punto.profundidad > 0.2 ? '1' : '0'
        etiquetaZona.style.transform = `translate(${punto.x}px, ${punto.y}px) translate(-50%, -100%)`
      }

      lienzoActual.style.cursor = resaltado ? 'pointer' : arrastreRef.current ? 'grabbing' : 'grab'
    }

    function asegurarFotograma(): void {
      if (fotogramaRef.current !== null) {
        return
      }
      ultimoTiempoRef.current = performance.now()
      fotogramaRef.current = window.requestAnimationFrame(bucle)
    }

    function bucle(tiempo: number): void {
      fotogramaRef.current = null
      const transcurrido = Math.min(0.05, Math.max(0, (tiempo - ultimoTiempoRef.current) / 1000))
      ultimoTiempoRef.current = tiempo
      const animando = !pausadaRef.current && visibleRef.current
      if (animando) {
        camaraRef.current.angulo += VELOCIDAD_ROTACION_ISLA * transcurrido
      }
      pintar()
      if (animando) {
        asegurarFotograma()
      }
    }

    function solicitarPintado(): void {
      if (fotogramaRef.current !== null) {
        return
      }
      ultimoTiempoRef.current = performance.now()
      fotogramaRef.current = window.requestAnimationFrame(bucle)
    }

    const manejarRueda = (evento: WheelEvent) => {
      evento.preventDefault()
      const camara = camaraRef.current
      camara.zoom = limitar(
        camara.zoom * Math.exp(-evento.deltaY * 0.0012),
        LIMITES_CAMARA_ISLA.zoomMin,
        LIMITES_CAMARA_ISLA.zoomMax,
      )
      solicitarPintado()
    }

    const manejarVisibilidad = () => {
      visibleRef.current = document.visibilityState !== 'hidden'
      if (!visibleRef.current) {
        if (fotogramaRef.current !== null) {
          window.cancelAnimationFrame(fotogramaRef.current)
          fotogramaRef.current = null
        }
        return
      }
      solicitarPintado()
    }

    const observadorDeTamano = new ResizeObserver(() => solicitarPintado())
    observadorDeTamano.observe(contenedor)
    lienzo.addEventListener('wheel', manejarRueda, { passive: false })
    document.addEventListener('visibilitychange', manejarVisibilidad)
    solicitarPintadoRef.current = solicitarPintado
    solicitarPintado()

    return () => {
      if (fotogramaRef.current !== null) {
        window.cancelAnimationFrame(fotogramaRef.current)
        fotogramaRef.current = null
      }
      observadorDeTamano.disconnect()
      lienzo.removeEventListener('wheel', manejarRueda)
      document.removeEventListener('visibilitychange', manejarVisibilidad)
      if (solicitarPintadoRef.current === solicitarPintado) {
        solicitarPintadoRef.current = () => {}
      }
    }
  }, [escena])

  useEffect(() => {
    pausadaRef.current = pausada
    if (!pausada) {
      solicitarPintadoRef.current()
    }
  }, [pausada])

  const coordenadasEnLienzo = (evento: EventoPuntero<HTMLCanvasElement>) => {
    const lienzo = lienzoRef.current
    if (!lienzo) {
      return { x: 0, y: 0, dentro: false }
    }
    const rectangulo = lienzo.getBoundingClientRect()
    const x = evento.clientX - rectangulo.left
    const y = evento.clientY - rectangulo.top
    return {
      x,
      y,
      dentro: x >= 0 && y >= 0 && x <= rectangulo.width && y <= rectangulo.height,
    }
  }

  const manejarPunteroAbajo = (evento: EventoPuntero<HTMLCanvasElement>) => {
    if (evento.button !== 0 && evento.button !== 2) {
      return
    }
    evento.currentTarget.setPointerCapture(evento.pointerId)
    const tipo = evento.button === 2 || evento.shiftKey ? 'desplazar' : 'girar'
    arrastreRef.current = {
      tipo,
      idPuntero: evento.pointerId,
      ultimaX: evento.clientX,
      ultimaY: evento.clientY,
      movido: 0,
      boton: evento.button,
    }
    punteroRef.current = coordenadasEnLienzo(evento)
    solicitarPintadoRef.current()
  }

  const manejarPunteroMueve = (evento: EventoPuntero<HTMLCanvasElement>) => {
    punteroRef.current = coordenadasEnLienzo(evento)
    const arrastre = arrastreRef.current
    if (arrastre && arrastre.idPuntero === evento.pointerId) {
      const diferenciaX = evento.clientX - arrastre.ultimaX
      const diferenciaY = evento.clientY - arrastre.ultimaY
      arrastre.ultimaX = evento.clientX
      arrastre.ultimaY = evento.clientY
      arrastre.movido += Math.hypot(diferenciaX, diferenciaY)
      const camara = camaraRef.current
      if (arrastre.tipo === 'girar') {
        camara.angulo -= diferenciaX * 0.008
        camara.inclinacion = limitar(
          camara.inclinacion - diferenciaY * 0.005,
          LIMITES_CAMARA_ISLA.inclinacionMin,
          LIMITES_CAMARA_ISLA.inclinacionMax,
        )
      } else {
        camara.desplazamientoX += diferenciaX
        camara.desplazamientoY += diferenciaY
      }
    }
    solicitarPintadoRef.current()
  }

  const manejarPunteroArriba = (evento: EventoPuntero<HTMLCanvasElement>) => {
    const posicion = coordenadasEnLienzo(evento)
    punteroRef.current = posicion
    const arrastre = arrastreRef.current
    if (arrastre && arrastre.idPuntero === evento.pointerId) {
      if (evento.currentTarget.hasPointerCapture(evento.pointerId)) {
        evento.currentTarget.releasePointerCapture(evento.pointerId)
      }
      const fueClic =
        arrastre.tipo === 'girar' &&
        arrastre.boton === 0 &&
        arrastre.movido < 5 &&
        evento.button === 0
      arrastreRef.current = null
      if (fueClic) {
        const arbol = arbolMasCercanoBajoElPuntero(
          arbolesProyectadosRef.current,
          posicion.x,
          posicion.y,
        )
        if (arbol) {
          onAbrirArchivoRef.current(arbol.archivo)
        }
      }
    }
    solicitarPintadoRef.current()
  }

  const manejarPunteroCancelar = () => {
    arrastreRef.current = null
    punteroRef.current = { x: 0, y: 0, dentro: false }
    solicitarPintadoRef.current()
  }

  const manejarPunteroSalir = () => {
    if (!arrastreRef.current) {
      punteroRef.current = { x: 0, y: 0, dentro: false }
      solicitarPintadoRef.current()
    }
  }

  const manejarMenuContextual = (evento: { preventDefault: () => void }) => {
    evento.preventDefault()
  }

  const etiquetaZonas = `${isla.zonas.length} ${isla.zonas.length === 1 ? 'zona' : 'zonas'}`
  const etiquetaArchivos = `${isla.totalArchivos} ${isla.totalArchivos === 1 ? 'archivo' : 'archivos'}`
  const detalleLimite =
    isla.archivosOmitidos > 0
      ? ` Se dibujan ${isla.archivos.length} de ${isla.totalArchivos} para mantener la fluidez.`
      : ''
  const etiquetaLienzo = `Isla low-poly de la bóveda: ${etiquetaZonas} y ${etiquetaArchivos}.${detalleLimite} Arrastra para girar y usa la lista de archivos para abrir contenido con el teclado.`

  return (
    <div ref={contenedorRef} className="lienzoIsla">
      <canvas
        ref={lienzoRef}
        className="lienzoIslaCanvas"
        role="img"
        aria-label={etiquetaLienzo}
        onPointerDown={manejarPunteroAbajo}
        onPointerMove={manejarPunteroMueve}
        onPointerUp={manejarPunteroArriba}
        onPointerCancel={manejarPunteroCancelar}
        onPointerLeave={manejarPunteroSalir}
        onContextMenu={manejarMenuContextual}
      >
        {etiquetaLienzo}
      </canvas>
      {isla.zonas.map((zona) => (
        <div
          key={zona.id}
          className="etiquetaZonaIsla"
          ref={(elemento) => {
            if (elemento) {
              etiquetasZonaRef.current[zona.id] = elemento
            } else {
              delete etiquetasZonaRef.current[zona.id]
            }
          }}
        >
          {zona.nombre}
        </div>
      ))}
      {archivoResaltado && (
        <div ref={etiquetaArchivoRef} className="etiquetaArchivoIsla">
          {archivoResaltado.nombre}
        </div>
      )}
    </div>
  )
})
