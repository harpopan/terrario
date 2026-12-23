<#
.SYNOPSIS
  Arranca el empaquetado de Terrario en Windows.
.DESCRIPTION
  Ejecuta scripts/empaquetar.mjs con Node y le pasa las opciones indicadas.
  Se puede lanzar desde una terminal de PowerShell o con el botón derecho
  (Ejecutar con PowerShell).
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\empaquetar.ps1
.EXAMPLE
  .\scripts\empaquetar.ps1 -Rapido -Pausa
#>
param(
  [switch]$Rapido,
  [switch]$SinComprobaciones,
  [string[]]$Paquetes,
  [switch]$Pausa,
  [switch]$Ayuda
)

function MostrarAyuda {
  @'
Uso: powershell -ExecutionPolicy Bypass -File scripts\empaquetar.ps1 [opciones]

Opciones:
  -Rapido             Compila en depuración sin generar instalables.
  -Paquetes msi,nsis  Genera solo esos instalables (los permitidos por el sistema).
  -SinComprobaciones  Omite ESLint y cargo check.
  -Pausa              Espera a pulsar Enter al terminar.
  -Ayuda              Muestra esta ayuda.

Ejemplos:
  .\scripts\empaquetar.ps1
  .\scripts\empaquetar.ps1 -Rapido -Pausa
  .\scripts\empaquetar.ps1 -Paquetes msi,nsis
'@ | Write-Host
}

if ($Ayuda) {
  MostrarAyuda
  exit 0
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  [Console]::Error.WriteLine(
    'No se encontró Node.js. Instálalo desde https://nodejs.org y vuelve a intentarlo.'
  )
  exit 1
}

$rutaScript = Join-Path $PSScriptRoot 'empaquetar.mjs'
$raizProyecto = Split-Path -Parent $PSScriptRoot
$argumentos = @($rutaScript)

if ($Rapido) {
  $argumentos += '--rapido'
}
if ($SinComprobaciones) {
  $argumentos += '--sin-comprobaciones'
}
if ($Paquetes -and $Paquetes.Count -gt 0) {
  $argumentos += "--paquetes=$($Paquetes -join ',')"
}

Push-Location $raizProyecto
try {
  & node @argumentos
  $codigoSalida = $LASTEXITCODE
} finally {
  Pop-Location
}

if ($Pausa) {
  Read-Host 'Pulsa Enter para cerrar' | Out-Null
}

exit $codigoSalida
