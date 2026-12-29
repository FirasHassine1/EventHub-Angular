$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
function Invoke-Checked([string]$Command, [string[]]$Arguments) {
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Command failed (exit $LASTEXITCODE)." }
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw 'Node.js is missing. Install Node.js 22 LTS or 24 LTS first: winget install --id OpenJS.NodeJS.LTS -e. Then reopen PowerShell.'
}
Invoke-Checked 'node' @('--version')
Invoke-Checked 'npm.cmd' @('install')
Invoke-Checked 'npx.cmd' @('ng','version')
Invoke-Checked 'npm.cmd' @('run','build')
Invoke-Checked 'npx.cmd' @('playwright','install','chromium')
Invoke-Checked 'npm.cmd' @('test')
Write-Host 'Build and browser tests passed. Screenshots are in screenshots/.' -ForegroundColor Green
Write-Host 'Starting EventHub at http://localhost:4200. Press Ctrl+C to stop.'
Invoke-Checked 'npm.cmd' @('start','--','--open')
