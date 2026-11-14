$src = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html"
$dst1 = "C:\Users\91940\Desktop\DT PROJECT FILES\machina-dashboard-updated.html"
$dst2 = "C:\Users\91940\Downloads\machina-dashboard-updated.html"
$dst3 = "C:\Users\91940\Downloads\machina-dashboard-backend-connected.html"

Copy-Item -Path $src -Destination $dst1 -Force
Copy-Item -Path $src -Destination $dst2 -Force
Copy-Item -Path $src -Destination $dst3 -Force

Write-Output ("Desktop file size: " + (Get-Item $dst1).Length)
Write-Output ("Downloads updated file size: " + (Get-Item $dst2).Length)
Write-Output ("Downloads backend connected file size: " + (Get-Item $dst3).Length)
