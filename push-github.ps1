# Качува day2day-calculator на GitHub.
# Лозинката не е во скриптата. Git ја зема од Windows Credential Manager.
# Пуштање:
#   powershell -ExecutionPolicy Bypass -File .\push-github.ps1
# Скриптата сама прашува за пораката на commit.

$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

$remoteUrl = 'https://github.com/bojanstrkovski-21/day2day-calculator.git'

$existing = git remote get-url origin 2>$null
if ($LASTEXITCODE -ne 0) {
    git remote add origin $remoteUrl
} elseif ($existing -ne $remoteUrl) {
    git remote set-url origin $remoteUrl
}

git add -A

$changes = git status --porcelain
if (-not $changes) {
    Write-Host 'Нема локални промени. Се проверува само push.'
} else {
    $message = Read-Host 'Порака за commit'
    if ([string]::IsNullOrWhiteSpace($message)) {
        Write-Host 'Празна порака. Качувањето е прекинато.'
        exit 1
    }
    git commit -m $message
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

git push -u origin HEAD
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host 'Качено е на https://github.com/bojanstrkovski-21/day2day-calculator'
