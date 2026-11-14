$repoUrl = "https://github.com/AKSHAY-0713/PREDIQ-MAINTENANCE-"
try {
  $res = Invoke-WebRequest -Uri $repoUrl -UseBasicParsing -TimeoutSec 10
  Write-Host "Repository HTTP Status: $($res.StatusCode)"
} catch {
  Write-Host "Repository Check: $_"
}
