$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$logsDir = Join-Path $root "logs"

if (!(Test-Path $logsDir)) {
  New-Item -ItemType Directory -Path $logsDir | Out-Null
}

function Test-TcpEndpoint {
  param(
    [Parameter(Mandatory = $true)][string]$TargetHost,
    [Parameter(Mandatory = $true)][int]$Port,
    [int]$TimeoutMs = 2000
  )

  $client = New-Object System.Net.Sockets.TcpClient
  try {
    $async = $client.BeginConnect($TargetHost, $Port, $null, $null)
    $ok = $async.AsyncWaitHandle.WaitOne($TimeoutMs, $false)
    if (-not $ok) {
      return $false
    }
    $client.EndConnect($async)
    return $true
  } catch {
    return $false
  } finally {
    $client.Close()
  }
}

function Require-BackendDependencies {
  param(
    [Parameter(Mandatory = $true)][hashtable]$EnvMap
  )

  $dbHost = if ($EnvMap.ContainsKey("DB_HOST") -and $EnvMap["DB_HOST"]) { $EnvMap["DB_HOST"] } else { "127.0.0.1" }
  $dbPort = if ($EnvMap.ContainsKey("DB_PORT") -and $EnvMap["DB_PORT"]) { [int]$EnvMap["DB_PORT"] } else { 3306 }
  $dbName = if ($EnvMap.ContainsKey("DB_NAME")) { $EnvMap["DB_NAME"] } else { "" }
  $dbUser = if ($EnvMap.ContainsKey("DB_USERNAME")) { $EnvMap["DB_USERNAME"] } else { "" }
  $dbPassword = if ($EnvMap.ContainsKey("DB_PASSWORD")) { $EnvMap["DB_PASSWORD"] } else { "" }

  if ([string]::IsNullOrWhiteSpace($dbName) -or [string]::IsNullOrWhiteSpace($dbUser)) {
    throw "DB_NAME/DB_USERNAME is missing in backend .env.dev."
  }
  if ([string]::IsNullOrWhiteSpace($dbPassword)) {
    throw "DB_PASSWORD is missing in backend .env.dev."
  }

  Write-Host "Checking MySQL endpoint: ${dbHost}:${dbPort}"
  if (-not (Test-TcpEndpoint -TargetHost $dbHost -Port $dbPort)) {
    throw "MySQL endpoint unreachable (${dbHost}:${dbPort}). Please start/fix MySQL before backend startup."
  }
}

function Parse-DotEnvFile {
  param(
    [Parameter(Mandatory = $true)][string]$FilePath
  )

  $envMap = @{}
  if (!(Test-Path $FilePath)) {
    Write-Host "Env file not found, skip loading: $FilePath"
    return $envMap
  }

  Get-Content -Path $FilePath | ForEach-Object {
    $line = $_.Trim()
    if ($line.Length -gt 0 -and -not $line.StartsWith("#")) {
      $idx = $line.IndexOf("=")
      if ($idx -gt 0) {
        $key = $line.Substring(0, $idx).Trim()
        if ($key.Length -gt 0) {
          $value = $line.Substring($idx + 1).Trim()
          if (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'"))) {
            $value = $value.Substring(1, $value.Length - 2)
          }
          $envMap[$key] = $value
        }
      }
    }
  }
  return $envMap
}

function Start-ServiceProcess {
  param(
    [Parameter(Mandatory = $true)][string]$Name,
    [Parameter(Mandatory = $true)][string]$WorkDir,
    [Parameter(Mandatory = $true)][string]$EnvFilePath,
    [Parameter(Mandatory = $true)][string]$Command,
    [Parameter(Mandatory = $true)][string]$Args,
    [Parameter(Mandatory = $true)][string]$OutLog,
    [Parameter(Mandatory = $true)][string]$ErrLog,
    [int]$StartupGraceSeconds = 3
  )

  Write-Host "Loading env for $Name from $EnvFilePath"
  $envMap = Parse-DotEnvFile -FilePath $EnvFilePath
  Write-Host "Loaded env vars for ${Name}: $($envMap.Count)"

  if ($Name -eq "backend") {
    Require-BackendDependencies -EnvMap $envMap
  }

  $backupEnv = @{}
  foreach ($key in $envMap.Keys) {
    $backupEnv[$key] = [System.Environment]::GetEnvironmentVariable($key, "Process")
    [System.Environment]::SetEnvironmentVariable($key, $envMap[$key], "Process")
  }

  $fullOutLog = Join-Path $logsDir $OutLog
  $fullErrLog = Join-Path $logsDir $ErrLog

  try {
    $proc = Start-Process `
      -FilePath $Command `
      -ArgumentList $Args `
      -WorkingDirectory $WorkDir `
      -RedirectStandardOutput $fullOutLog `
      -RedirectStandardError $fullErrLog `
      -PassThru
  } finally {
    foreach ($key in $envMap.Keys) {
      [System.Environment]::SetEnvironmentVariable($key, $backupEnv[$key], "Process")
    }
  }

  Start-Sleep -Seconds $StartupGraceSeconds
  if ($proc.HasExited) {
    Write-Host ""
    Write-Host "[$Name] exited early with code $($proc.ExitCode). Log tail:"
    if (Test-Path $fullErrLog) {
      Get-Content -Tail 60 $fullErrLog | ForEach-Object { Write-Host $_ }
    }
    if (Test-Path $fullOutLog) {
      Get-Content -Tail 60 $fullOutLog | ForEach-Object { Write-Host $_ }
    }
    throw "Service '$Name' failed to stay alive after startup."
  }

  [PSCustomObject]@{
    Name = $Name
    PID = $proc.Id
    OutLog = $fullOutLog
    ErrLog = $fullErrLog
  }
}

$services = @()

# $services += Start-ServiceProcess `
#   -Name "backend" `
#   -WorkDir (Join-Path $root "backend") `
#   -EnvFilePath (Join-Path $root "backend/.env.dev") `
#   -Command "mvn" `
#   -Args "spring-boot:run" `
#   -OutLog "backend-live.out.log" `
#   -ErrLog "backend-live.err.log" `
#   -StartupGraceSeconds 15

$services += Start-ServiceProcess `
  -Name "frontend-admin" `
  -WorkDir (Join-Path $root "frontend") `
  -EnvFilePath (Join-Path $root "frontend/.env.dev") `
  -Command "npm.cmd" `
  -Args "run dev" `
  -OutLog "frontend-admin-live.out.log" `
  -ErrLog "frontend-admin-live.err.log"

$services += Start-ServiceProcess `
  -Name "frontend-user" `
  -WorkDir (Join-Path $root "frontend-user") `
  -EnvFilePath (Join-Path $root "frontend-user/.env.dev") `
  -Command "npm.cmd" `
  -Args "run dev" `
  -OutLog "frontend-user-live.out.log" `
  -ErrLog "frontend-user-live.err.log"

Write-Host ""
Write-Host "Started services:"
$services | Format-Table -AutoSize

Write-Host ""
Write-Host "Expected URLs:"
Write-Host "backend       -> http://localhost:8080"
Write-Host "frontend-admin-> http://localhost:5173"
Write-Host "frontend-user -> http://localhost:5174 (or next available port)"
Write-Host ""
Write-Host "Logs directory: $logsDir"
