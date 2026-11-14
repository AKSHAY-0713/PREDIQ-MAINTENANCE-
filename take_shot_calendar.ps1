$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$shot2 = 'C:\Users\91940\.gemini\antigravity\brain\5bef6dbd-08f2-466f-865d-cb7f2c197b1c\preview-calendar.png'
Start-Process -FilePath $chrome -ArgumentList @(
  '--headless',
  '--disable-gpu',
  '--no-sandbox',
  '--window-size=1400,1000',
  "--screenshot=$shot2",
  'http://localhost:8085/#calendar'
) -Wait
if (Test-Path $shot2) {
  Write-Host "Captured calendar screenshot: $((Get-Item $shot2).Length) bytes"
}
