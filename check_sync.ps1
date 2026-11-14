$f1 = 'C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html'
$f2 = 'C:\Users\91940\Desktop\DT PROJECT FILES\machina-dashboard-updated.html'
$f3 = 'C:\Users\91940\Downloads\machina-dashboard-updated.html'
$f4 = 'C:\Users\91940\Downloads\machina-dashboard-backend-connected.html'

[PSCustomObject]@{
  Workspace = (Get-Item $f1).Length
  Desktop = (Get-Item $f2).Length
  Downloads1 = (Get-Item $f3).Length
  Downloads2 = (Get-Item $f4).Length
} | Format-List
