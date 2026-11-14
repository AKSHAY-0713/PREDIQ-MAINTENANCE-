$check = @('winget', 'curl', 'tar', 'pwsh', 'powershell', 'dotnet')
foreach ($c in $check) {
  $p = (Get-Command $c -ErrorAction SilentlyContinue)
  Write-Host "$c : $(if($p){$p.Source}else{'Not found'})"
}
