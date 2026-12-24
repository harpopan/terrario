import { create } from 'zustand'
import type {
  ConfiguracionDados,
  ContenidoAbierto,
  IdentificadorDistribucion,
  IdentificadorHerramienta,
  PestanaArchivo,
  PestanaDados,
  PestanaVisualizador,
  ResultadoTirada,
  TarjetaVisualizador,
} from '../tipos/visualizador'
import { obtenerNumeroDeTarjetas } from '../utilidades/distribuciones'
import {
  claveDePestana,
  claveDePestanaHerramienta,
  crearPestanaHerramienta,
} from '../utilidades/pestanas'

const DISTRIBUCION_INICIAL: IdentificadorDistribucion = 'tresColumnas'

function crearTarjetas(cantidad: number): TarjetaVisualizador[] {
  return Array.from({ length: cantidad }, (_, indice) => ({
    id: `tarjeta-${indice}`,
    pestanas: [],
    pestanaActiva: null,
  }))
}

/** Devuelve la clave de la pestaña activa tras cerrar o quitar una de la lista. */
function pestanaActivaVecina(
  pestanasRestantes: PestanaVisualizador[],
  indiceEliminado: number,
): string | null {
  const vecina = pestanasRestantes[indiceEliminado] ?? pestanasRestantes[indiceEliminado - 1]
  return vecina ? claveDePestana(vecina) : null
}

function actualizarTarjeta(
  tarjetas: TarjetaVisualizador[],
  idTarjeta: string,
  actualizar: (tarjeta: TarjetaVisualizador) => TarjetaVisualizador,
): TarjetaVisualizador[] {
  return tarjetas.map((tarjeta) => (tarjeta.id === idTarjeta ? actualizar(tarjeta) : tarjeta))
}

/** Aplica un cambio a la pestaña de dados de una tarjeta, si existe. */
function actualizarPestanaDados(
  tarjeta: TarjetaVisualizador,
  actualizar: (pestana: PestanaDados) => PestanaDados,
): TarjetaVisualizador {
  return {
    ...tarjeta,
    pestanas: tarjeta.pestanas.map((pestana) =>
      pestana.tipo === 'herramienta' ? actualizar(pestana) : pestana,
    ),
  }
}

interface EstadoVisualizador {
  barraLateralVisible: boolean
  alternarBarraLateral: () => void
  distribucion: IdentificadorDistribucion
  tarjetas: TarjetaVisualizador[]
  /** Tarjeta que recibe los archivos y herramientas abiertos con clic desde la barra lateral. */
  tarjetaActivaId: string
  cambiarDistribucion: (distribucion: IdentificadorDistribucion) => void
  /** Vacía todas las tarjetas y pestañas al abrir otra bóveda. */
  limpiarTarjetas: () => void
  abrirArchivo: (contenido: ContenidoAbierto) => void
  abrirArchivoEnTarjeta: (idTarjeta: string, contenido: ContenidoAbierto) => void
  /** Abre o activa una herramienta en la tarjeta activa. */
  abrirHerramienta: (herramienta: IdentificadorHerramienta) => void
  /** Abre o activa la pestaña de una herramienta en la tarjeta indicada. */
  abrirHerramientaEnTarjeta: (idTarjeta: string, herramienta: IdentificadorHerramienta) => void
  activarTarjeta: (idTarjeta: string) => void
  activarPestana: (idTarjeta: string, clave: string) => void
  cerrarPestana: (idTarjeta: string, clave: string) => void
  moverPestana: (idOrigen: string, idDestino: string, clave: string) => void
  /** Cambia la configuración de la pestaña de dados de una tarjeta. */
  actualizarConfiguracionDados: (idTarjeta: string, configuracion: ConfiguracionDados) => void
  /** Guarda el resultado de la última tirada de la pestaña de dados de una tarjeta. */
  registrarResultadoDados: (idTarjeta: string, resultado: ResultadoTirada) => void
}

export const usarEstadoVisualizador = create<EstadoVisualizador>((set, get) => ({
  barraLateralVisible: true,
  alternarBarraLateral: () =>
    set((estado) => ({ barraLateralVisible: !estado.barraLateralVisible })),
  distribucion: DISTRIBUCION_INICIAL,
  tarjetas: crearTarjetas(obtenerNumeroDeTarjetas(DISTRIBUCION_INICIAL)),
  tarjetaActivaId: 'tarjeta-0',
  cambiarDistribucion: (distribucion) => {
    set((estado) => {
      if (estado.distribucion === distribucion) {
        return {}
      }
      const cantidad = obtenerNumeroDeTarjetas(distribucion)
      const tarjetas = crearTarjetas(cantidad).map(
        (vacia, indice) => estado.tarjetas[indice] ?? vacia,
      )

      // Al reducir la distribución no se pierde contenido: las pestañas de las
      // tarjetas sobrantes se añaden a la última tarjeta que queda. Si la última ya
      // tiene una pestaña con la misma clave (por ejemplo, los dados), se conserva esa.
      const sobrantes = estado.tarjetas.slice(cantidad)
      if (sobrantes.length > 0) {
        const ultima = tarjetas[cantidad - 1]
        const pestanas = [...ultima.pestanas]
        for (const tarjeta of sobrantes) {
          for (const pestana of tarjeta.pestanas) {
            if (
              !pestanas.some(
                (existente) => claveDePestana(existente) === claveDePestana(pestana),
              )
            ) {
              pestanas.push(pestana)
            }
          }
        }
        const pestanaActiva =
          ultima.pestanaActiva ??
          (ultima.pestanas.length === 0 && pestanas.length > 0
            ? claveDePestana(pestanas[pestanas.length - 1])
            : null)
        tarjetas[cantidad - 1] = { ...ultima, pestanas, pestanaActiva }
      }

      const tarjetaActivaId = tarjetas.some((tarjeta) => tarjeta.id === estado.tarjetaActivaId)
        ? estado.tarjetaActivaId
        : tarjetas[0].id

      return { distribucion, tarjetas, tarjetaActivaId }
    })
  },
  limpiarTarjetas: () => {
    set((estado) => ({
      tarjetas: crearTarjetas(obtenerNumeroDeTarjetas(estado.distribucion)),
      tarjetaActivaId: 'tarjeta-0',
    }))
  },
  abrirArchivo: (contenido) => {
    const { tarjetas, tarjetaActivaId } = get()
    const tarjetaVacia = tarjetas.find((tarjeta) => tarjeta.pestanas.length === 0)
    const tarjetaActiva = tarjetas.find((tarjeta) => tarjeta.id === tarjetaActivaId)
    const destino = tarjetaVacia ?? tarjetaActiva ?? tarjetas[0]
    get().abrirArchivoEnTarjeta(destino.id, contenido)
  },
  abrirArchivoEnTarjeta: (idTarjeta, contenido) => {
    set((estado) => {
      if (!estado.tarjetas.some((tarjeta) => tarjeta.id === idTarjeta)) {
        return {}
      }
      const pestana: PestanaArchivo = {
        tipo: 'archivo',
        ruta: contenido.ruta,
        nombre: contenido.nombre,
      }
      return {
        tarjetaActivaId: idTarjeta,
        tarjetas: actualizarTarjeta(estado.tarjetas, idTarjeta, (tarjeta) => {
          const yaAbierto = tarjeta.pestanas.some(
            (existente) => claveDePestana(existente) === contenido.ruta,
          )
          return {
            ...tarjeta,
            pestanas: yaAbierto ? tarjeta.pestanas : [...tarjeta.pestanas, pestana],
            pestanaActiva: contenido.ruta,
          }
        }),
      }
    })
  },
  abrirHerramienta: (herramienta) => {
    get().abrirHerramientaEnTarjeta(get().tarjetaActivaId, herramienta)
  },
  abrirHerramientaEnTarjeta: (idTarjeta, herramienta) => {
    set((estado) => {
      if (!estado.tarjetas.some((tarjeta) => tarjeta.id === idTarjeta)) {
        return {}
      }
      const clave = claveDePestanaHerramienta(herramienta)
      return {
        tarjetaActivaId: idTarjeta,
        tarjetas: actualizarTarjeta(estado.tarjetas, idTarjeta, (tarjeta) => {
          const yaAbierta = tarjeta.pestanas.some(
            (existente) => claveDePestana(existente) === clave,
          )
          return {
            ...tarjeta,
            pestanas: yaAbierta
              ? tarjeta.pestanas
              : [...tarjeta.pestanas, crearPestanaHerramienta(herramienta)],
            pestanaActiva: clave,
          }
        }),
      }
    })
  },
  activarTarjeta: (idTarjeta) => {
    set({ tarjetaActivaId: idTarjeta })
  },
  activarPestana: (idTarjeta, clave) => {
    set((estado) => ({
      tarjetaActivaId: idTarjeta,
      tarjetas: actualizarTarjeta(estado.tarjetas, idTarjeta, (tarjeta) => ({
        ...tarjeta,
        pestanaActiva: clave,
      })),
    }))
  },
  cerrarPestana: (idTarjeta, clave) => {
    set((estado) => ({
      tarjetas: actualizarTarjeta(estado.tarjetas, idTarjeta, (tarjeta) => {
        const indice = tarjeta.pestanas.findIndex((pestana) => claveDePestana(pestana) === clave)
        if (indice === -1) {
          return tarjeta
        }
        const pestanas = tarjeta.pestanas.filter((pestana) => claveDePestana(pestana) !== clave)
        const pestanaActiva =
          tarjeta.pestanaActiva === clave ? pestanaActivaVecina(pestanas, indice) : tarjeta.pestanaActiva
        return { ...tarjeta, pestanas, pestanaActiva }
      }),
    }))
  },
  moverPestana: (idOrigen, idDestino, clave) => {
    set((estado) => {
      if (idOrigen === idDestino) {
        return {}
      }
      const origen = estado.tarjetas.find((tarjeta) => tarjeta.id === idOrigen)
      const indiceOrigen =
        origen?.pestanas.findIndex((pestana) => claveDePestana(pestana) === clave) ?? -1
      const pestanaMovida = origen && indiceOrigen >= 0 ? origen.pestanas[indiceOrigen] : undefined
      const destinoExiste = estado.tarjetas.some((tarjeta) => tarjeta.id === idDestino)
      if (!origen || !pestanaMovida || !destinoExiste) {
        return {}
      }

      const tarjetas = estado.tarjetas.map((tarjeta) => {
        if (tarjeta.id === idOrigen) {
          const pestanas = tarjeta.pestanas.filter((pestana) => claveDePestana(pestana) !== clave)
          const pestanaActiva =
            tarjeta.pestanaActiva === clave
              ? pestanaActivaVecina(pestanas, indiceOrigen)
              : tarjeta.pestanaActiva
          return { ...tarjeta, pestanas, pestanaActiva }
        }
        if (tarjeta.id === idDestino) {
          const yaAbierta = tarjeta.pestanas.some((pestana) => claveDePestana(pestana) === clave)
          return {
            ...tarjeta,
            pestanas: yaAbierta ? tarjeta.pestanas : [...tarjeta.pestanas, pestanaMovida],
            pestanaActiva: clave,
          }
        }
        return tarjeta
      })

      return { tarjetas, tarjetaActivaId: idDestino }
    })
  },
  actualizarConfiguracionDados: (idTarjeta, configuracion) => {
    set((estado) => ({
      tarjetas: actualizarTarjeta(estado.tarjetas, idTarjeta, (tarjeta) =>
        actualizarPestanaDados(tarjeta, (pestana) => ({ ...pestana, configuracion })),
      ),
    }))
  },
  registrarResultadoDados: (idTarjeta, resultado) => {
    set((estado) => ({
      tarjetas: actualizarTarjeta(estado.tarjetas, idTarjeta, (tarjeta) =>
        actualizarPestanaDados(tarjeta, (pestana) => ({ ...pestana, ultimoResultado: resultado })),
      ),
    }))
  },
}))
