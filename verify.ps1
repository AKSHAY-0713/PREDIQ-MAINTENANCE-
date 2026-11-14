$r = Invoke-WebRequest -Uri "http://localhost:8085/" -UseBasicParsing
$c = $r.Content
Write-Output ("login-splash present: " + $c.Contains("loginSplash"))
Write-Output ("connectedSensorsTable present: " + $c.Contains("connectedSensorsTable"))
Write-Output ("openConnectSensorModal present: " + $c.Contains("openConnectSensorModal"))
Write-Output ("splashQuickLogin present: " + $c.Contains("splashQuickLogin"))
Write-Output ("logoutMachina present: " + $c.Contains("logoutMachina"))
Write-Output ("applyRolePermissions present: " + $c.Contains("applyRolePermissions"))
Write-Output ("Access Restricted guard present: " + $c.Contains("Access Restricted"))
Write-Output ("Role tab manager present: " + $c.Contains("tab-manager"))
Write-Output ("Sign In btn present: " + $c.Contains("splashLoginBtn"))
Write-Output ("File size: " + $c.Length + " bytes")
