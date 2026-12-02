# Pembaruan data harian PanganLens (jalankan dari laptop/PC di Indonesia).
# Server Bapanas menolak IP luar negeri, jadi langkah ini tidak bisa dijalankan dari GitHub/Vercel.
#   powershell -ExecutionPolicy Bypass -File scripts\update-data.ps1
# Bisa dijadwalkan lewat Task Scheduler (mis. setiap hari 10.00).
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
python pipeline/collect_bapanas.py 120
python pipeline/collect_weather.py
python pipeline/build_dataset.py
git add src/data data/processed data/raw/bapanas_prices.csv data/raw/bapanas_meta.json data/raw/rain.csv
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  git commit -m "data: pembaruan harian $(Get-Date -Format yyyy-MM-dd)"
  git push
  vercel deploy --prod --yes
} else { Write-Host 'Tidak ada data baru.' }
