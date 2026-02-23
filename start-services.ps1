$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$logsDir = Join-Path $root "logs"

if (!(Test-Path $logsDir)) {
  New-Item -ItemType Directory -Path $logsDir | Out-Null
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
    [Parameter(Mandatory = $true)][string]$ErrLog
  )

  Write-Host "Loading env for $Name from $EnvFilePath"
  $envMap = Parse-DotEnvFile -FilePath $EnvFilePath
  Write-Host "Loaded env vars for ${Name}: $($envMap.Count)"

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

  [PSCustomObject]@{
    Name = $Name
    PID = $proc.Id
    OutLog = $fullOutLog
    ErrLog = $fullErrLog
  }
}

$services = @()

$services += Start-ServiceProcess `
  -Name "backend" `
  -WorkDir (Join-Path $root "backend") `
  -EnvFilePath (Join-Path $root "backend/.env.dev") `
  -Command "mvn" `
  -Args "spring-boot:run" `
  -OutLog "backend-live.out.log" `
  -ErrLog "backend-live.err.log"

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
