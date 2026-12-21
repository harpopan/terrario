import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { DatosTemaPersonalizado, ModoTema } from '../../tipos/tema'
import { usarEstadoTemas } from '../../estado/estadoTemas'
import { TOKENS_TEMA, validarDatosTema } from '../../utilidades/temasPersonalizados'

interface PropiedadesDialogoTemaPersonalizado {
  datosIniciales: DatosTemaPersonalizado
  esEdicion: boolean
  onCerrar: () => void
}

/** Diálogo para crear o editar un tema personalizado (nombre, modo y tokens). */
export function DialogoTemaPersonalizado({
  datosIniciales,
  esEdicion,
  onCerrar,
}: PropiedadesDialogoTemaPersonalizado) {
  const dialogoRef = useRef<HTMLDialogElement>(null)
  const idTitulo = useId()
  const guardarTemaPersonalizado = usarEstadoTemas((estado) => estado.guardarTemaPersonalizado)
  const [nombre, setNombre] = useState(datosIniciales.nombre)
  const [modo, setModo] = useState<ModoTema>(datosIniciales.modo)
  const [tokens, setTokens] = useState<Record<string, string>>({ ...datosIniciales.tokens })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dialogo = dialogoRef.current
    if (dialogo && !dialogo.open) {
      dialogo.showModal()
    }
  }, [])

  const grupos = new Map<string, typeof TOKENS_TEMA>()
  for (const meta of TOKENS_TEMA) {
    const lista = grupos.get(meta.grupo) ?? []
    lista.push(meta)
    grupos.set(meta.grupo, lista)
  }

  const cambiarToken = (token: string, valor: string) => {
    setTokens((actuales) => ({ ...actuales, [token]: valor }))
  }

  const manejarEnvio = (evento: FormEvent) => {
    evento.preventDefault()
    const validado = validarDatosTema({ nombre, modo, tokens })
    if (!validado.ok || !validado.datos) {
      setError(validado.error ?? 'Los datos del tema no son válidos')
      return
    }
    guardarTemaPersonalizado({
      id: datosIniciales.id,
      nombre: validado.datos.nombre,
      modo: validado.datos.modo,
      tokens: validado.datos.tokens,
    })
    onCerrar()
  }

  return (
    <dialog
      ref={dialogoRef}
      className="dialogoGestion dialogoTema"
      aria-labelledby={idTitulo}
      onCancel={(evento) => {
        evento.preventDefault()
        onCerrar()
      }}
    >
      <form className="formularioDialogo" onSubmit={manejarEnvio}>
        <h2 id={idTitulo} className="tituloDialogo">
          {esEdicion ? `Editar tema «${datosIniciales.nombre}»` : 'Nuevo tema personalizado'}
        </h2>

        <div className="cuerpoDialogo">
          <label className="etiquetaDialogo" htmlFor={`${idTitulo}-nombre`}>
            Nombre
          </label>
          <input
            id={`${idTitulo}-nombre`}
            type="text"
            className="entradaDialogo"
            value={nombre}
            maxLength={60}
            onChange={(evento) => setNombre(evento.target.value)}
            placeholder="Mi tema"
            autoFocus
          />
          <label className="etiquetaDialogo" htmlFor={`${idTitulo}-modo`}>
            Modo de color
          </label>
          <select
            id={`${idTitulo}-modo`}
            className="entradaDialogo"
            value={modo}
            onChange={(evento) => setModo(evento.target.value as ModoTema)}
          >
            <option value="oscuro">Oscuro</option>
            <option value="claro">Claro</option>
          </select>
          <p className="ayudaDialogo">
            El modo decide cómo se pintan los controles nativos y el editor de Markdown.
          </p>
        </div>

        {Array.from(grupos.entries()).map(([grupo, metas]) => (
          <fieldset key={grupo} className="grupoTokensTema">
            <legend className="etiquetaDialogo">{grupo}</legend>
            <div className="rejillaTokensTema">
              {metas.map((meta) => {
                const valor = tokens[meta.token] ?? ''
                const valorParaSelector = /^#[0-9a-f]{6}$/i.test(valor) ? valor : '#000000'
                return (
                  <label key={meta.token} className="campoTokenTema" title={meta.token}>
                    <span className="nombreTokenTema">{meta.etiqueta}</span>
                    <span className="controlesTokenTema">
                      {meta.tipo === 'color' && (
                        <input
                          type="color"
                          className="selectorColorToken"
                          value={valorParaSelector}
                          onChange={(evento) => cambiarToken(meta.token, evento.target.value)}
                          aria-label={`${meta.etiqueta} (selector de color)`}
                        />
                      )}
                      <input
                        type="text"
                        className="entradaTokenTema"
                        value={valor}
                        onChange={(evento) => cambiarToken(meta.token, evento.target.value)}
                        aria-label={meta.etiqueta}
                        spellCheck={false}
                      />
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))}

        {error && (
          <p className="mensajeErrorDialogo" role="alert">
            {error}
          </p>
        )}

        <div className="accionesDialogo">
          <button type="button" className="botonDialogo" onClick={onCerrar}>
            Cancelar
          </button>
          <button type="submit" className="botonDialogo botonDialogoPrincipal">
            {esEdicion ? 'Guardar cambios' : 'Crear tema'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
