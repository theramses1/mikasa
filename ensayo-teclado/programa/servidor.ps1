# Ensayo de Teclado - servidor local
# Sirve la carpeta "programa" en http://localhost:8765/ y abre el navegador.
# (YouTube no reproduce videos dentro de archivos abiertos con doble clic,
#  por eso el programa necesita este pequeno servidor local.)

$ErrorActionPreference = 'Stop'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }
# Sitios que el programa puede consultar para buscar canciones
$allowedHosts = @('www.youtube.com', 'youtube.com', 'lrclib.net', 'www.cifraclub.com', 'cifraclub.com')
$browserUA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

function Get-Remote([string]$target) {
    $u = $null
    if (-not [Uri]::TryCreate($target, [UriKind]::Absolute, [ref]$u)) { return @(400, 'url invalida') }
    if ($u.Scheme -ne 'https' -or -not ($allowedHosts -contains $u.Host.ToLower())) { return @(403, 'sitio no permitido') }
    $wr = [Net.HttpWebRequest]::Create($u)
    $wr.UserAgent = $browserUA
    $wr.Accept = 'text/html,application/json;q=0.9,*/*;q=0.8'
    $wr.Headers.Add('Accept-Language', 'es-419,es;q=0.9,en;q=0.8')
    $wr.AutomaticDecompression = [Net.DecompressionMethods]::GZip -bor [Net.DecompressionMethods]::Deflate
    $wr.Timeout = 20000
    $wr.ReadWriteTimeout = 20000
    $resp = $null
    try {
        $resp = $wr.GetResponse()
    } catch {
        $ex = $_.Exception
        while ($ex -ne $null -and -not ($ex -is [Net.WebException])) { $ex = $ex.InnerException }
        if ($ex -ne $null -and $ex.Response -ne $null) { $resp = $ex.Response } else { return @(502, 'sin conexion') }
    }
    try {
        $code = [int]$resp.StatusCode
        $sr = New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8)
        $text = $sr.ReadToEnd()
        $sr.Close()
    } finally { $resp.Close() }
    return @($code, $text)
}
$Host.UI.RawUI.WindowTitle = 'Ensayo de Teclado'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8765
$url  = "http://localhost:$port/"

function Open-App { Start-Process $url }

# Si ya esta abierto, solo abre otra ventana del navegador.
try {
    $r = Invoke-WebRequest -Uri ($url + 'ping') -UseBasicParsing -TimeoutSec 2
    if ($r.Content -eq 'ensayo') { Open-App; exit }
} catch { }

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($url)
try {
    $listener.Start()
} catch {
    Write-Host ''
    Write-Host "  No se pudo iniciar: el puerto $port esta ocupado por otro programa." -ForegroundColor Red
    Write-Host '  Cierra otros programas o reinicia la computadora y vuelve a intentarlo.'
    Write-Host ''
    Read-Host '  Presiona Enter para salir'
    exit 1
}

$mime = @{
    '.html' = 'text/html; charset=utf-8'; '.htm' = 'text/html; charset=utf-8'
    '.js'   = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'; '.txt' = 'text/plain; charset=utf-8'
    '.svg'  = 'image/svg+xml'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.ico' = 'image/x-icon'
}

Clear-Host
Write-Host ''
Write-Host '  ==============================================' -ForegroundColor Cyan
Write-Host '     ENSAYO DE TECLADO esta funcionando' -ForegroundColor Cyan
Write-Host '  ==============================================' -ForegroundColor Cyan
Write-Host ''
Write-Host "   Direccion:  $url"
Write-Host ''
Write-Host '   - Deja esta ventana abierta (puedes minimizarla).'
Write-Host '   - Para salir del programa, cierra esta ventana.'
Write-Host ''

Open-App

while ($listener.IsListening) {
    try {
        $ctx = $listener.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response
        $res.Headers.Add('Cache-Control', 'no-cache')
        $path = [Uri]::UnescapeDataString($req.Url.AbsolutePath)
        if ($path -eq '/ping') {
            $bytes = [Text.Encoding]::UTF8.GetBytes('ensayo')
            $res.ContentType = 'text/plain'
        } elseif ($path -eq '/api/get') {
            try { $out = Get-Remote $req.QueryString['url'] } catch { $out = @(502, "$_") }
            $res.StatusCode = [int]$out[0]
            $res.ContentType = 'text/plain; charset=utf-8'
            $bytes = [Text.Encoding]::UTF8.GetBytes([string]$out[1])
        } else {
            if ($path -eq '/' -or $path -eq '') { $path = '/index.html' }
            $full = [IO.Path]::GetFullPath((Join-Path $root ($path.TrimStart('/').Replace('/', '\'))))
            if ($full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $full -PathType Leaf)) {
                $bytes = [IO.File]::ReadAllBytes($full)
                $ext = [IO.Path]::GetExtension($full).ToLower()
                if ($mime.ContainsKey($ext)) { $res.ContentType = $mime[$ext] } else { $res.ContentType = 'application/octet-stream' }
            } else {
                $res.StatusCode = 404
                $bytes = [Text.Encoding]::UTF8.GetBytes('No encontrado')
            }
        }
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
        $res.OutputStream.Close()
    } catch {
        try { $res.Abort() } catch { }
    }
}
