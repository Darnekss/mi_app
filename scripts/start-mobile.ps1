# Start dev server for mobile testing
# This script runs npm install (if needed) and starts Vite exposed to local network
Write-Host "Running npm install..."
npm install

Write-Host "Starting dev server on all interfaces (host) at port 5173..."
# Forward additional args to Vite if provided
npm run dev -- --host --port 5173
