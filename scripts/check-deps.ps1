# Check Node/npm presence and versions
Write-Host "Checking environment..."
where.exe node 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Node not found in PATH. Install Node.js from https://nodejs.org/ or use nvm-windows." -ForegroundColor Red
  exit 1
}

node -v
npm -v

Write-Host "Environment looks OK." -ForegroundColor Green

Write-Host "To start dev server exposed to LAN run: .\start-mobile.ps1" -ForegroundColor Yellow
