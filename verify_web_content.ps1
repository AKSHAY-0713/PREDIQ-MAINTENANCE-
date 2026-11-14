$res = Invoke-WebRequest -Uri 'http://localhost:8085/' -UseBasicParsing
Write-Host "Contains 'PREDIQ MACHINE': $($res.Content.Contains('PREDIQ MACHINE'))"
Write-Host "Contains 'prediq-logo.png': $($res.Content.Contains('prediq-logo.png'))"
Write-Host "Contains 'AI Predictive Maintenance': $($res.Content.Contains('AI Predictive Maintenance'))"
