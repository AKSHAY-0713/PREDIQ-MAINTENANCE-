$r = Invoke-WebRequest -Uri 'http://localhost:8085/' -TimeoutSec 5 -UseBasicParsing
Write-Host "HTTP $($r.StatusCode) size=$($r.Content.Length)"
