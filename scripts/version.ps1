<#
.SYNOPSIS
  Cambia la versión de Terrario.
.DESCRIPTION
  Ejecuta scripts/version.mjs con Node para actualizar package.json,
  src-tauri/Cargo.toml y src-tauri/tauri.conf.json.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\version.ps1 0.2.0
.EXAMPLE
  .\scripts\version.ps1 0.2.0 -Pausa
#>
param(
  [Parameter(Position = 0)]
  [string]$Version,
  [switch]$Pausa
)

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  [Console]::Error.WriteLine(
    'No se encontró Node.js. Instálalo desde https://nodejs.org y vuelve a intentarlo.'
  )
  exit 1
}

if (-not $Version) {
  [Console]::Error.WriteLine(
    'Uso: powershell -ExecutionPolicy Bypass -File scripts\version.ps1 X.Y.Z   (por ejemplo, 0.2.0)'
  )
  exit 1
}

$rutaScript = Join-Path $PSScriptRoot 'version.mjs'
$raizProyecto = Split-Path -Parent $PSScriptRoot

Push-Location $raizProyecto
try {
  & node $rutaScript $Version
  $codigoSalida = $LASTEXITCODE
} finally {
  Pop-Location
}

if ($Pausa) {
  Read-Host 'Pulsa Enter para cerrar' | Out-Null
}

exit $codigoSalida
