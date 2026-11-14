function Get-ToolPath($name) {
  $cmd = Get-Command $name -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source } else { return $null }
}

$report = [PSCustomObject]@{
  Node = (Get-ToolPath 'node')
  NPM = (Get-ToolPath 'npm')
  Java = (Get-ToolPath 'java')
  Javac = (Get-ToolPath 'javac')
  Gradle = (Get-ToolPath 'gradle')
  AndroidHome = $env:ANDROID_HOME
  AndroidSdkRoot = $env:ANDROID_SDK_ROOT
  Adb = (Get-ToolPath 'adb')
  Keytool = (Get-ToolPath 'keytool')
  Git = (Get-ToolPath 'git')
}

$report | Format-List

# Check SDK & JDK directories
Write-Host "--- Scanning Common Paths ---"
$pathsToCheck = @(
  "$env:LOCALAPPDATA\Android\Sdk",
  "C:\Android\Sdk",
  "C:\Program Files\Android\Android Studio",
  "C:\Program Files\Java",
  "C:\Program Files\Eclipse Adoptium",
  "C:\Program Files\Android\Android Studio\jbr",
  "C:\Program Files\Android\Android Studio\jre"
)

foreach ($p in $pathsToCheck) {
  if (Test-Path $p) {
    Write-Host "EXISTS: $p"
  }
}
