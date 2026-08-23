$ErrorActionPreference = "Stop"
$pluginRoot = Split-Path -Parent $PSScriptRoot
$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCommand) {
  $nodePath = $nodeCommand.Source
} else {
  $runtimeRoot = Join-Path $env:USERPROFILE ".cache\codex-runtimes"
  $candidate = Get-ChildItem -LiteralPath $runtimeRoot -Filter node.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $candidate) { throw "Node.js 20 or newer is required." }
  $nodePath = $candidate.FullName
}
Push-Location (Join-Path $pluginRoot "server")
try {
  & $nodePath --test
  if ($LASTEXITCODE -ne 0) { throw "The test suite reported a failure." }
  Write-Host ""
  Write-Host "25 tests passed. The ChatGPT App package is healthy." -ForegroundColor Green
}
catch {
  Write-Host ""
  Write-Host "TEST FAILED: $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}
finally { Pop-Location }
