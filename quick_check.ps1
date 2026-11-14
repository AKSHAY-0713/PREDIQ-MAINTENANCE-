$file = 'C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html'
$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
# Check for display section both encoded forms
Write-Host "Display section (amp): " ($content.Contains('Display &amp; Units'))
Write-Host "Display section (raw): " ($content.Contains('Display & Units'))
Write-Host "settingTempUnit present: " ($content.Contains('settingTempUnit'))
Write-Host "settingPressUnit present: " ($content.Contains('settingPressUnit'))
# Check server
$r = Invoke-WebRequest -Uri 'http://localhost:8085/' -UseBasicParsing -TimeoutSec 5
Write-Host "Server HTTP $($r.StatusCode) size=$($r.Content.Length)"
