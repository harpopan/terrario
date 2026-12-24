import type { PestanaDados, TipoDado } from '../../../tipos/visualizador'
import { usarEstadoVisualizador } from '../../../estado/estadoVisualizador'
import {
  CANTIDAD_DADOS_MAXIMA,
  CANTIDAD_DADOS_MINIMA,
  MODIFICADOR_MAXIMO,
  MODIFICADOR_MINIMO,
  TIPOS_DADO,
  desgloseTirada,
  formulaTirada,
  limitarEntero,
  tirarDados,
} from '../../../utilidades/dados'

interface PropiedadesCampoNumerico {
  id: string
  etiqueta: string
  valor: number
  minimo: number
  maximo: number
  onCambiar: (valor: number) => void
}

/** Ajusta el valor escrito a los límites y lo guarda si ha cambiado. */
function confirmarCampoNumerico(
  entrada: HTMLInputElement,
  valor: number,
  minimo: number,
  maximo: number,
  onCambiar: (valor: number) => void,
) {
  const numero = Number.parseInt(entrada.value, 10)
  const valorValido = Number.isFinite(numero) ? limitarEntero(numero, minimo, maximo) : valor
  entrada.value = String(valorValido)
  if (valorValido !== valor) {
    onCambiar(valorValido)
  }
}

/** Campo numérico que admite la escritura intermedia y ajusta el valor a los límites al salir. */
function CampoNumericoDados({
  id,
  etiqueta,
  valor,
  minimo,
  maximo,
  onCambiar,
}: PropiedadesCampoNumerico) {
  return (
    <label className="campoDados" htmlFor={id}>
      <span className="etiquetaDados">{etiqueta}</span>
      <input
        id={id}
        className="entradaDados"
        type="number"
        inputMode="numeric"
        min={minimo}
        max={maximo}
        step={1}
        defaultValue={valor}
        onChange={(evento) => {
          const numero = Number.parseInt(evento.target.value, 10)
          if (Number.isFinite(numero) && numero >= minimo && numero <= maximo) {
            onCambiar(numero)
          }
        }}
        onBlur={(evento) =>
          confirmarCampoNumerico(evento.currentTarget, valor, minimo, maximo, onCambiar)
        }
        onKeyDown={(evento) => {
          if (evento.key === 'Enter') {
            confirmarCampoNumerico(evento.currentTarget, valor, minimo, maximo, onCambiar)
          }
        }}
      />
    </label>
  )
}

/** Visor de la pestaña de dados: tipo de dado, cantidad, modificador y resultado. */
export function VisorDados({ tarjetaId, pestana }: { tarjetaId: string; pestana: PestanaDados }) {
  const actualizarConfiguracionDados = usarEstadoVisualizador(
    (estado) => estado.actualizarConfiguracionDados,
  )
  const registrarResultadoDados = usarEstadoVisualizador(
    (estado) => estado.registrarResultadoDados,
  )
  const { configuracion, ultimoResultado } = pestana

  const tirar = () => {
    registrarResultadoDados(tarjetaId, tirarDados(configuracion))
  }

  const cambiarTipoDado = (tipoDado: TipoDado) => {
    actualizarConfiguracionDados(tarjetaId, { ...configuracion, tipoDado })
  }

  const cambiarCantidad = (cantidad: number) => {
    actualizarConfiguracionDados(tarjetaId, { ...configuracion, cantidad })
  }

  const cambiarModificador = (modificador: number) => {
    actualizarConfiguracionDados(tarjetaId, { ...configuracion, modificador })
  }

  return (
    <div className="visorDados">
      <div className="configuracionDados">
        <div className="grupoDados" role="group" aria-label="Tipo de dado">
          {TIPOS_DADO.map((tipo) => {
            const activo = configuracion.tipoDado === tipo
            return (
              <button
                key={tipo}
                type="button"
                className={`botonDado${activo ? ' botonDadoActivo' : ''}`}
                aria-pressed={activo}
                aria-label={`Dado de ${tipo} caras`}
                onClick={() => cambiarTipoDado(tipo)}
              >
                d{tipo}
              </button>
            )
          })}
        </div>
        <div className="camposDados">
          <CampoNumericoDados
            id={`cantidadDados-${tarjetaId}`}
            etiqueta="Cantidad"
            valor={configuracion.cantidad}
            minimo={CANTIDAD_DADOS_MINIMA}
            maximo={CANTIDAD_DADOS_MAXIMA}
            onCambiar={cambiarCantidad}
          />
          <CampoNumericoDados
            id={`modificadorDados-${tarjetaId}`}
            etiqueta="Modificador"
            valor={configuracion.modificador}
            minimo={MODIFICADOR_MINIMO}
            maximo={MODIFICADOR_MAXIMO}
            onCambiar={cambiarModificador}
          />
        </div>
        <div className="accionesDados">
          <button type="button" className="botonTirarDados" onClick={tirar}>
            Tirar
          </button>
        </div>
      </div>
      <div className="resultadoDados" aria-live="polite">
        {ultimoResultado ? (
          <>
            <p className="totalDados">{ultimoResultado.total}</p>
            <p className="desgloseDados">
              {formulaTirada(ultimoResultado)} → {desgloseTirada(ultimoResultado)}
            </p>
            <button type="button" className="botonSecundarioDados" onClick={tirar}>
              Repetir
            </button>
          </>
        ) : (
          <p className="mensajeDados">Elige el tipo de dado y pulsa «Tirar».</p>
        )}
      </div>
    </div>
  )
}
