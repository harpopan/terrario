import { Search, X } from 'lucide-react'
import { usarEstadoBoveda } from '../../estado/estadoBoveda'

/** Campo de texto que filtra el árbol de la bóveda por nombre. */
export function CampoFiltro() {
  const filtro = usarEstadoBoveda((estado) => estado.filtro)
  const cambiarFiltro = usarEstadoBoveda((estado) => estado.cambiarFiltro)

  return (
    <div className="campoFiltro">
      <Search size={14} aria-hidden="true" className="iconoCampoFiltro" />
      <input
        id="filtroDeArchivos"
        type="text"
        className="entradaCampoFiltro"
        placeholder="Filtrar por nombre…"
        aria-label="Filtrar archivos por nombre"
        value={filtro}
        onChange={(evento) => cambiarFiltro(evento.target.value)}
      />
      {filtro.length > 0 && (
        <button
          type="button"
          className="botonLimpiarFiltro"
          onClick={() => cambiarFiltro('')}
          aria-label="Limpiar filtro"
          title="Limpiar filtro"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
