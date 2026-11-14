$srcImg = "C:\Users\91940\.gemini\antigravity\brain\5bef6dbd-08f2-466f-865d-cb7f2c197b1c\.user_uploaded\media_1794665531212_f5356ca8.jpg"
$destDir = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard"

Write-Host "Checking source image: $(Test-Path $srcImg)"
Copy-Item $srcImg "$destDir\prediq-logo.jpg" -Force
Copy-Item $srcImg "$destDir\logo.jpg" -Force

# Let's also create PNG versions of different sizes using System.Drawing
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile($srcImg)
$img.Save("$destDir\prediq-logo.png", [System.Drawing.Imaging.ImageFormat]::Png)
$img.Save("$destDir\logo.png", [System.Drawing.Imaging.ImageFormat]::Png)

# Also generate icon-192.png and icon-512.png for PWA / App icon
function Resize-Image($src, $w, $h, $out) {
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.DrawImage($src, 0, 0, $w, $h)
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
}

Resize-Image $img 192 192 "$destDir\icon-192.png"
Resize-Image $img 512 512 "$destDir\icon-512.png"
$img.Dispose()

Write-Host "Images and icons created successfully in $destDir"
