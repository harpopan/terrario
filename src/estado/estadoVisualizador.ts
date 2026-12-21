import { create } from 'zustand'
import type {
  ContenidoAbierto,
  IdentificadorDistribucion,
  TarjetaVisualizador,
} from '../tipos/visualizador'
import { obtenerNumeroDeTarjetas } from '../utilidades/distribuciones'

const DISTRIBUCION_INICIAL: IdentificadorDistribucion = 'tresColumnas'

function crearTarjetas(cantidad: number): TarjetaVisualizador[] {
  return Array.from({ length: cantidad }, (_, indice) => ({
    id: `tarjeta-${indice}`,
    pestanas: [],
    pestanaActiva: null,
  }))
}

/** Devuelve la tarjeta activa tras cerrar o quitar una pestaña de su lista. */
function pestanaActivaVecina(
  pestanasRestantes: ContenidoAbierto[],
  indiceEliminado: number,
): string | null {
  const vecina = pestanasRestantes[indiceEliminado] ?? pestanasRestantes[indiceEliminado - 1]
  return vecina ? vecina.ruta : null
}

function actualizarTarjeta(
  tarjetas: TarjetaVisualizador[],
  idTarjeta: string,
  actualizar: (tarjeta: TarjetaVisualizador) => TarjetaVisualizador,
): TarjetaVisualizador[] {
  return tarjetas.map((tarjeta) => (tarjeta.id === idTarjeta ? actualizar(tarjeta) : tarjeta))
}

interface EstadoVisualizador {
  barraLateralVisible: boolean
  alternarBarraLateral: () => void
  distribucion: IdentificadorDistribucion
  tarjetas: TarjetaVisualizador[]
  /** Tarjeta que recibe los archivos abiertos con clic desde la barra lateral. */
  tarjetaActivaId: string
  cambiarDistribucion: (distribucion: IdentificadorDistribucion) => void
  /** Vacía todas las tarjetas y pestañas al abrir otra bóveda. */
  limpiarTarjetas: () => void
  abrirArchivo: (contenido: ContenidoAbierto) => void
  abrirArchivoEnTarjeta: (idTarjeta: string, contenido: ContenidoAbierto) => void
  activarTarjeta: (idTarjeta: string) => void
  activarPestana: (idTarjeta: string, ruta: string) => void
  cerrarPestana: (idTarjeta: string, ruta: string) => void
  moverPestana: (idOrigen: string, idDestino: string, ruta: string) => void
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
      // tarjetas sobrantes se añaden a la última tarjeta que queda.
      const sobrantes = estado.tarjetas.slice(cantidad)
      if (sobrantes.length > 0) {
        const ultima = tarjetas[cantidad - 1]
        const pestanas = [...ultima.pestanas]
        for (const tarjeta of sobrantes) {
          for (const pestana of tarjeta.pestanas) {
            if (!pestanas.some((existente) => existente.ruta === pestana.ruta)) {
              pestanas.push(pestana)
            }
          }
        }
        const pestanaActiva =
          ultima.pestanaActiva ??
          (ultima.pestanas.length === 0 && pestanas.length > 0
            ? pestanas[pestanas.length - 1].ruta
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
      return {
        tarjetaActivaId: idTarjeta,
        tarjetas: actualizarTarjeta(estado.tarjetas, idTarjeta, (tarjeta) => {
          const yaAbierto = tarjeta.pestanas.some((pestana) => pestana.ruta === contenido.ruta)
          return {
            ...tarjeta,
            pestanas: yaAbierto ? tarjeta.pestanas : [...tarjeta.pestanas, contenido],
            pestanaActiva: contenido.ruta,
          }
        }),
      }
    })
  },
  activarTarjeta: (idTarjeta) => {
    set({ tarjetaActivaId: idTarjeta })
  },
  activarPestana: (idTarjeta, ruta) => {
    set((estado) => ({
      tarjetaActivaId: idTarjeta,
      tarjetas: actualizarTarjeta(estado.tarjetas, idTarjeta, (tarjeta) => ({
        ...tarjeta,
        pestanaActiva: ruta,
      })),
    }))
  },
  cerrarPestana: (idTarjeta, ruta) => {
    set((estado) => ({
      tarjetas: actualizarTarjeta(estado.tarjetas, idTarjeta, (tarjeta) => {
        const indice = tarjeta.pestanas.findIndex((pestana) => pestana.ruta === ruta)
        if (indice === -1) {
          return tarjeta
        }
        const pestanas = tarjeta.pestanas.filter((pestana) => pestana.ruta !== ruta)
        const pestanaActiva =
          tarjeta.pestanaActiva === ruta
            ? pestanaActivaVecina(pestanas, indice)
            : tarjeta.pestanaActiva
        return { ...tarjeta, pestanas, pestanaActiva }
      }),
    }))
  },
  moverPestana: (idOrigen, idDestino, ruta) => {
    set((estado) => {
      if (idOrigen === idDestino) {
        return {}
      }
      const origen = estado.tarjetas.find((tarjeta) => tarjeta.id === idOrigen)
      const contenido = origen?.pestanas.find((pestana) => pestana.ruta === ruta)
      const destinoExiste = estado.tarjetas.some((tarjeta) => tarjeta.id === idDestino)
      if (!origen || !contenido || !destinoExiste) {
        return {}
      }

      const tarjetas = estado.tarjetas.map((tarjeta) => {
        if (tarjeta.id === idOrigen) {
          const indice = tarjeta.pestanas.findIndex((pestana) => pestana.ruta === ruta)
          const pestanas = tarjeta.pestanas.filter((pestana) => pestana.ruta !== ruta)
          const pestanaActiva =
            tarjeta.pestanaActiva === ruta
              ? pestanaActivaVecina(pestanas, indice)
              : tarjeta.pestanaActiva
          return { ...tarjeta, pestanas, pestanaActiva }
        }
        if (tarjeta.id === idDestino) {
          const yaAbierto = tarjeta.pestanas.some((pestana) => pestana.ruta === ruta)
          return {
            ...tarjeta,
            pestanas: yaAbierto ? tarjeta.pestanas : [...tarjeta.pestanas, contenido],
            pestanaActiva: ruta,
          }
        }
        return tarjeta
      })

      return { tarjetas, tarjetaActivaId: idDestino }
    })
  },
}))
