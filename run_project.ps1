# ECOCYCLE - PowerShell Launcher (SIH26229)
Write-Host "======================================================================" -ForegroundColor Green
Write-Host "   ECOCYCLE - Bringing Informal Collectors into Formal Chain" -ForegroundColor White
Write-Host "   Smart India Hackathon (SIH26229)" -ForegroundColor Yellow
Write-Host "======================================================================" -ForegroundColor Green

$RootPath = $PSScriptRoot

Write-Host "`n[1/2] Starting Python FastAPI Backend on http://127.0.0.1:8000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$RootPath\backend'; python main.py"

Write-Host "[2/2] Starting React + Vite Frontend on http://localhost:5173..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$RootPath\frontend'; npm run dev"

Write-Host "`nServers launched successfully!" -ForegroundColor Green
Write-Host "API Swagger Documentation : http://127.0.0.1:8000/docs" -ForegroundColor Yellow
Write-Host "Web Application UI        : http://localhost:5173" -ForegroundColor Yellow
