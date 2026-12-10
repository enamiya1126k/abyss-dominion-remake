# The GM code lives in this local process and the inherited server process.
# Nothing is written to a project file, registry or persistent environment.
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
Push-Location $root
try {
    if (!(Test-Path (Join-Path $root '04_START_ONLINE.bat')) -or !(Test-Path (Join-Path $root 'src\ChapterThreeGm633.js'))) {
        throw 'Install the GM server update in your existing online-server folder first.'
    }
    if (!(Select-String -Path (Join-Path $root 'server.js') -SimpleMatch 'createChapterThreeGm633' -Quiet)) {
        throw 'server.js has not been updated for GM preview.'
    }
    $running = $false
    $probe = New-Object System.Net.Sockets.TcpClient
    try { $probe.Connect('127.0.0.1', 8787); $running = $true } catch {} finally { $probe.Dispose() }
    if ($running) { throw 'Port 8787 is already in use. Stop the old party server and tunnel before starting GM mode.' }
    Write-Host 'ABYSS DOMINION - GM preview startup'
    Write-Host 'Paste your own temporary code, or press Enter to generate a new one.'
    $secure = Read-Host 'GM code' -AsSecureString
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try { $code = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr); $secure.Dispose() }
    if ([string]::IsNullOrEmpty($code)) {
        $bytes = New-Object byte[] 32
        $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
        try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
        $code = [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+','-').Replace('/','_')
    }
    if ($code -cnotmatch '^[A-Za-z0-9_-]{32,128}$') { throw 'GM code must be 32-128 ASCII letters, digits, hyphens or underscores.' }
    $env:CHAPTER_THREE_GM_CODE = $code
    Write-Host ''
    Write-Host ('GM code for this server session: ' + $code) -ForegroundColor Green
    Write-Host 'Keep this code private. Enter it in Chapter III after the server is running.'
    Write-Host 'The usual party server and tunnel will start next.'
    $code = $null
    & $env:ComSpec /d /c '04_START_ONLINE.bat'
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
finally {
    Remove-Item Env:CHAPTER_THREE_GM_CODE -ErrorAction SilentlyContinue
    Pop-Location
}
