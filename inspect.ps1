$lines = Get-Content 'C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html'
for ($i = 0; $i -lt $lines.Count; $i++) {
  if ($lines[$i] -match 'id="page-dashboard"') {
    Write-Host "page-dashboard at line $($i+1)"
    for ($j = $i; $j -lt [Math]::Min($lines.Count, $i + 60); $j++) {
      Write-Host $lines[$j]
    }
    break
  }
}
