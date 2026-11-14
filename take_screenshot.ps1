$chromePaths = @(
  'C:\Program Files\Google\Chrome\Application\chrome.exe',
  'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
)
$chrome = $chromePaths | Where-Object { Test-Path $_ } | Select-Object -First 1

if ($chrome) {
  Write-Host "Found Chrome at $chrome"
  $shot1 = 'C:\Users\91940\.gemini\antigravity\brain\5bef6dbd-08f2-466f-865d-cb7f2c197b1c\preview-dashboard-danger.png'
  Start-Process -FilePath $chrome -ArgumentList @(
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1400,1000',
    "--screenshot=$shot1",
    'http://localhost:8085/'
  ) -Wait
  if (Test-Path $shot1) {
    Write-Host "Captured dashboard danger screenshot: $((Get-Item $shot1).Length) bytes"
  }
} else {
  Write-Host "Chrome not found"
}
