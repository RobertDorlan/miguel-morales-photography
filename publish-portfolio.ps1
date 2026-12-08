$ErrorActionPreference = 'Stop'
& python (Join-Path $PSScriptRoot 'publish_portfolio.py') @args
exit $LASTEXITCODE
