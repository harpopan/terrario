import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { iniciarPersistenciaDeSesion, restaurarUltimaSesion } from './estado/estadoSesion'
import { inicializarNavegacion } from './estado/estadoNavegacion'
import { inicializarTema } from './estado/estadoTemas'
import './estilos/variablesTema.css'
import './estilos/estilosGlobales.css'

inicializarTema()
inicializarNavegacion()

/// Restaura la última sesión antes de pintar la app y empieza a guardarla.
async function iniciarAplicacion(): Promise<void> {
  await restaurarUltimaSesion()
  iniciarPersistenciaDeSesion()

  const contenedorRaiz = document.getElementById('raiz')
  if (!contenedorRaiz) {
    throw new Error('No se encontró el elemento raíz de la aplicación')
  }

  createRoot(contenedorRaiz).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void iniciarAplicacion()
