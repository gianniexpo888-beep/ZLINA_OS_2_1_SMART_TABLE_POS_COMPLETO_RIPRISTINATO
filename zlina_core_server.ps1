param([int]$Port = 8080)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Prefix = "http://127.0.0.1:$Port/"

function Get-ContentType([string]$Path) {
    switch ([IO.Path]::GetExtension($Path).ToLowerInvariant()) {
        '.html' { 'text/html; charset=utf-8' }
        '.htm'  { 'text/html; charset=utf-8' }
        '.js'   { 'application/javascript; charset=utf-8' }
        '.css'  { 'text/css; charset=utf-8' }
        '.json' { 'application/json; charset=utf-8' }
        '.csv'  { 'text/csv; charset=utf-8' }
        '.png'  { 'image/png' }
        '.jpg'  { 'image/jpeg' }
        '.jpeg' { 'image/jpeg' }
        '.svg'  { 'image/svg+xml' }
        '.ico'  { 'image/x-icon' }
        default { 'application/octet-stream' }
    }
}

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add($Prefix)
try {
    $listener.Start()
} catch {
    Write-Host "ERRORE: impossibile avviare ZLINA CORE sulla porta $Port." -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "ZLINA CORE SERVER ATTIVO" -ForegroundColor Green
Write-Host "Indirizzo: $Prefix" -ForegroundColor Cyan
Write-Host "Un solo avvio, nessuna installazione Python richiesta." -ForegroundColor Gray
Write-Host "Chiudi questa finestra per arrestare il Core." -ForegroundColor Gray
Write-Host ""

Start-Process "$Prefix`ZLINA_CORE.html"

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $requestPath = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart('/'))
        if ([string]::IsNullOrWhiteSpace($requestPath)) { $requestPath = 'ZLINA_CORE.html' }

        $candidate = Join-Path $Root ($requestPath -replace '/', [IO.Path]::DirectorySeparatorChar)
        $fullPath = [IO.Path]::GetFullPath($candidate)
        $rootFull = [IO.Path]::GetFullPath($Root)

        if (-not $fullPath.StartsWith($rootFull, [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
            $context.Response.StatusCode = 404
            $bytes = [Text.Encoding]::UTF8.GetBytes('ZLINA CORE: file non trovato')
        } else {
            $context.Response.StatusCode = 200
            $context.Response.ContentType = Get-ContentType $fullPath
            $context.Response.Headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
            $context.Response.Headers['Pragma'] = 'no-cache'
            $bytes = [IO.File]::ReadAllBytes($fullPath)
        }

        $context.Response.ContentLength64 = $bytes.Length
        $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        $context.Response.OutputStream.Close()
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
