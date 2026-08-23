$ErrorActionPreference = "Stop"
$pluginRoot = Split-Path -Parent $PSScriptRoot
$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCommand) {
  $nodePath = $nodeCommand.Source
} else {
  $runtimeRoot = Join-Path $env:USERPROFILE ".cache\codex-runtimes"
  $candidate = Get-ChildItem -LiteralPath $runtimeRoot -Filter node.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $candidate) { throw "Node.js 20 or newer is required. Install Node.js, then run this file again." }
  $nodePath = $candidate.FullName
}
Write-Host "Retail AI ChatGPT App is starting at http://127.0.0.1:3000/mcp"
Write-Host "Keep this window open. Press Ctrl+C to stop the server."
& $nodePath (Join-Path $pluginRoot "server\src\http.mjs")
