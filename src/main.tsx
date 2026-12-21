import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { inicializarTema } from './estado/estadoTemas'
import './estilos/variablesTema.css'
import './estilos/estilosGlobales.css'

inicializarTema()

const contenedorRaiz = document.getElementById('raiz')

if (!contenedorRaiz) {
  throw new Error('No se encontró el elemento raíz de la aplicación')
}

createRoot(contenedorRaiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
