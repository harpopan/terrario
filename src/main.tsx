import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './estilos/variablesTema.css'
import './estilos/estilosGlobales.css'

const contenedorRaiz = document.getElementById('raiz')

if (!contenedorRaiz) {
  throw new Error('No se encontró el elemento raíz de la aplicación')
}

createRoot(contenedorRaiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
