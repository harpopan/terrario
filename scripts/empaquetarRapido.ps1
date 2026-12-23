<#
.SYNOPSIS
  Compila Terrario en depuración sin generar instalables.
.DESCRIPTION
  Atajo de scripts/empaquetar.ps1 con la opción -Rapido. Acepta las mismas
  opciones y las pasa tal cual.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\empaquetarRapido.ps1
.EXAMPLE
  .\scripts\empaquetarRapido.ps1 -Pausa
#>
$rutaEmpaquetar = Join-Path $PSScriptRoot 'empaquetar.ps1'
& $rutaEmpaquetar -Rapido @args
exit $LASTEXITCODE
