# Ensayo de Teclado - servidor local (version 2)
# Sirve la carpeta "programa" en http://localhost:8765/ y abre el navegador.
# Tambien descarga, en paralelo, las paginas que el programa necesita para
# buscar canciones (YouTube, lrclib.net, Ultimate Guitar, LaCuerda).

$ErrorActionPreference = 'Stop'
$Host.UI.RawUI.WindowTitle = 'Ensayo de Teclado'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8765
$url  = "http://localhost:$port/"
$version = 'ensayo-3'

try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }
[Net.ServicePointManager]::DefaultConnectionLimit = 64
Add-Type -AssemblyName System.Net.Http
Add-Type -AssemblyName System.Web.Extensions

$allowedHosts = @(
    'www.youtube.com', 'lrclib.net',
    'www.ultimate-guitar.com', 'tabs.ultimate-guitar.com',
    'acordes.lacuerda.net', 'www.cifraclub.com'
)

$handler = New-Object System.Net.Http.HttpClientHandler
$handler.AutomaticDecompression = [Net.DecompressionMethods]::GZip -bor [Net.DecompressionMethods]::Deflate
$handler.UseCookies = $false
$http = New-Object System.Net.Http.HttpClient($handler)
$http.Timeout = [TimeSpan]::FromSeconds(40)
[void]$http.DefaultRequestHeaders.TryAddWithoutValidation('User-Agent', 'EnsayoTeclado/2.0')
[void]$http.DefaultRequestHeaders.TryAddWithoutValidation('Accept-Language', 'es-419,es;q=0.9,en;q=0.8')

$json = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$json.MaxJsonLength = [int]::MaxValue

# Descarga varias direcciones al mismo tiempo y devuelve @{status; text} por cada una
function Get-Many($urls) {
    $tasks = @()
    foreach ($t in $urls) {
        $u = $null
        $ok = [Uri]::TryCreate([string]$t, [UriKind]::Absolute, [ref]$u)
        if ($ok -and $u.Scheme -eq 'https' -and ($allowedHosts -contains $u.Host.ToLower())) {
            $tasks += , $http.GetAsync($u)
        } else {
            $tasks += , $null
        }
    }
    $real = @($tasks | Where-Object { $_ -ne $null })
    if ($real.Count -gt 0) {
        try { [void][Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]$real, 45000) } catch { }
    }
    $results = @()
    foreach ($task in $tasks) {
        $code = 403; $text = ''
        if ($task -ne $null) {
            if ($task.Status -eq [Threading.Tasks.TaskStatus]::RanToCompletion) {
                $resp = $task.Result
                $code = [int]$resp.StatusCode
                try {
                    $bytes = $resp.Content.ReadAsByteArrayAsync().Result
                    $text = [Text.Encoding]::UTF8.GetString($bytes)
                } catch { $code = 502 }
                $resp.Dispose()
            } else {
                $code = 502
            }
        }
        $results += , @{ status = $code; text = $text }
    }
    return , $results
}

function Open-App { Start-Process $url }

# Si ya esta abierto, solo abre otra ventana del navegador.
try {
    $r = Invoke-WebRequest -Uri ($url + 'ping') -UseBasicParsing -TimeoutSec 2
    if ($r.Content -eq $version) { Open-App; exit }
    if ($r.Content -like 'ensayo*') {
        Write-Host ''
        Write-Host '  Hay una version anterior de Ensayo abierta.' -ForegroundColor Yellow
        Write-Host '  Cierra la otra ventana negra de "Ensayo de Teclado" y vuelve a abrir el programa.'
        Write-Host ''
        Read-Host '  Presiona Enter para salir'
        exit
    }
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
            $bytes = [Text.Encoding]::UTF8.GetBytes($version)
            $res.ContentType = 'text/plain'
        } elseif ($path -eq '/api/multi' -and $req.HttpMethod -eq 'POST') {
            $sr = New-Object IO.StreamReader($req.InputStream, [Text.Encoding]::UTF8)
            $body = $sr.ReadToEnd(); $sr.Close()
            $urls = @()
            try { $urls = @($json.DeserializeObject($body)['urls']) } catch { }
            $out = Get-Many $urls
            $res.ContentType = 'application/json; charset=utf-8'
            $bytes = [Text.Encoding]::UTF8.GetBytes($json.Serialize($out))
        } elseif ($path -eq '/api/get') {
            $one = (Get-Many @($req.QueryString['url']))[0]
            $res.StatusCode = [int]$one.status
            $res.ContentType = 'text/plain; charset=utf-8'
            $bytes = [Text.Encoding]::UTF8.GetBytes([string]$one.text)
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
