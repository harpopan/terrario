import type { ReactNode } from 'react'
import type { IdentificadorTema } from '../../tipos/tema'

// Iconos de línea de IconOven (licencia MIT), con rejilla de 24 px, trazo de 1,5 y extremos
// redondeados, igual que Heroicons. Heroicons no tiene iconos de concha, pulpo, cuervo ni planta.
const ICONOS_TEMA: Partial<Record<IdentificadorTema, ReactNode>> = {
  oscuro: (
    <g>
      <path d="M12 3a6.5 6.5 0 0 0 9 9a9 9 0 1 1-9-9" />
      <path d="M17.5 3.75q.33 2.42 2.75 2.75q-2.42.33-2.75 2.75q-.33-2.42-2.75-2.75q2.42-.33 2.75-2.75" />
    </g>
  ),
  claro: (
    <g>
      <circle cx="12" cy="12" r="4.25" />
      <path d="M19 12h2.25m-4.3 4.95l1.59 1.59M12 19v2.25m-4.95-4.3l-1.59 1.59M5 12H2.75m4.3-4.95L5.46 5.46M12 5V2.75m4.95 4.3l1.59-1.59" />
    </g>
  ),
  vivero: (
    <path d="M5.75 13.25h12.5l-1.4 6.6a1.75 1.75 0 0 1-1.7 1.4h-6.3a1.75 1.75 0 0 1-1.7-1.4Zm6.25 0v-4.5m-.75 1.5q-5.625 0-6-5.25q5.625 0 6 5.25m1.5-1.5c.25-3.5 2.25-5.5 6-5.5c-.25 3.5-2.25 5.5-6 5.5" />
  ),
  nautilus: (
    <g>
      <path d="M10 18.5c-4-1.25-7-4.75-7-8.25c0-4.25 4-7.5 9-7.5s9 3.25 9 7.5c0 3.5-3 7-7 8.25Z" />
      <rect width="6.5" height="2.75" x="8.75" y="18.5" rx=".75" />
      <path d="M12 16.25V6M9.5 16L7 7.5m7.5 8.5L17 7.5" />
    </g>
  ),
  akkoro: (
    <g>
      <path d="M5.25 10.5a6.75 6.75 0 0 1 13.5 0c0 1.75-.5 3-1.5 4H6.75c-1-1-1.5-2.25-1.5-4m2 5.5c-.5 2.25-2 3.75-4 4.25m7-4c0 2.25-.75 3.75-2 5m5.5-5c0 2.25.75 3.75 2 5m1-5.25c.5 2.25 2 3.75 4 4.25" />
      <path strokeWidth="2" d="M9.5 10h.01m4.99 0h.01" />
    </g>
  ),
  samjoko: (
    <g>
      <path d="M7.5 6.25c0-1 .75-1.75 1.75-1.75h1c1.5 0 2.5 1 2.75 2.5c3 1 5.25 3.25 6.25 5.75l1.7 2.6c.25.35.2.85-.15 1.1l-.75.55c-.3.2-.7.2-.95-.05l-2.6-1.45c-1.25.9-2.75 1.5-4.5 1.5c-3 0-5.25-2-5.25-4.75c0-1.75.5-3 1.25-4.25c-.35-.45-.5-1.1-.5-1.75" />
      <path d="M7.6 5.6L3.25 7.15c-.45.15-.45.75 0 .9L7.5 9.1Zm3.15 11.3l-.5 4.35H9m4.5-5.5l.5 4.5h1.25" />
      <path strokeWidth="2" d="M10 6.75h.01" />
    </g>
  ),
  marea: (
    <g>
      <path d="M2.75 21.25C2.75 11 8.5 4.75 15 4.75c3.6 0 6.25 2.4 6.25 5.75c0 1.5-1.25 2.5-2.5 2.5c-1.5 0-2-1.25-3.5-1.25c-2.75 0-5.75 3.75-5.75 9.5Z" />
      <path d="M12.75 18.25c1.25 0 1.25-1 2.5-1s1.25 1 2.5 1s1.25-1 2.5-1m-7.5 4h8.5" />
    </g>
  ),
}

/** Icono asociado a un tema integrado (sustituye a la muestra circular de color). */
export function IconoTema({ tema }: { tema: IdentificadorTema }) {
  return (
    <svg
      className="iconoTema"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONOS_TEMA[tema]}
    </svg>
  )
}
