Add-Type -AssemblyName System.Drawing

function Create-AppIcon($size, $outputPath) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

  # Background dark navy
  $bgBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(6, 19, 38))
  $g.FillRectangle($bgBrush, 0, 0, $size, $size)

  # Outer glow circle
  $glowPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(40, 32, 186, 255)), ($size * 0.08)
  $margin = $size * 0.12
  $g.DrawEllipse($glowPen, $margin, $margin, ($size - 2 * $margin), ($size - 2 * $margin))

  # Main Cyan Ring
  $ringPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(32, 186, 255)), ($size * 0.05)
  $g.DrawEllipse($ringPen, ($size * 0.2), ($size * 0.2), ($size * 0.6), ($size * 0.6))

  # Center text / symbol (Gear M)
  $fontFamily = [System.Drawing.FontFamily]::GenericSansSerif
  $font = New-Object System.Drawing.Font $fontFamily, ($size * 0.35), [System.Drawing.FontStyle]::Bold
  $textBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
  $format = New-Object System.Drawing.StringFormat
  $format.Alignment = [System.Drawing.StringAlignment]::Center
  $format.LineAlignment = [System.Drawing.StringAlignment]::Center

  $rect = New-Object System.Drawing.RectangleF 0, 0, $size, $size
  $g.DrawString("M", $font, $textBrush, $rect, $format)

  $bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
  Write-Host "Created $outputPath ($size x $size)"
}

$dir = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard"
Create-AppIcon 192 "$dir\icon-192.png"
Create-AppIcon 512 "$dir\icon-512.png"
