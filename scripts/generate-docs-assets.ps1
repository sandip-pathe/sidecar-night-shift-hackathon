Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

function New-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $p = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $d = $r * 2
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

function Draw-Mark($g, [float]$x, [float]$y, [float]$size, [bool]$rounded) {
  # Coordinates are authored on a 512x512 grid and scaled to the requested size.
  $s = $size / 512.0
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  $bg1 = [System.Drawing.ColorTranslator]::FromHtml('#0B1220')
  $bg2 = [System.Drawing.ColorTranslator]::FromHtml('#16233F')
  $cyan = [System.Drawing.ColorTranslator]::FromHtml('#38BDF8')
  $green = [System.Drawing.ColorTranslator]::FromHtml('#22C55E')
  $amber = [System.Drawing.ColorTranslator]::FromHtml('#F59E0B')
  $ink = [System.Drawing.ColorTranslator]::FromHtml('#06101F')

  $bgBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.PointF]::new($x, $y),
    [System.Drawing.PointF]::new($x + $size, $y + $size),
    $bg1, $bg2)
  if ($rounded) {
    $bgPath = New-RoundedRectPath $x $y $size $size (116.0 * $s)
    $g.FillPath($bgBrush, $bgPath)
    $bgPath.Dispose()
  } else {
    $g.FillRectangle($bgBrush, $x, $y, $size, $size)
  }
  $bgBrush.Dispose()

  # Subtle inner highlight
  $borderPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(22, 255, 255, 255), [float](8.0 * $s))
  $inset = 4.0 * $s
  if ($rounded) {
    $borderPath = New-RoundedRectPath ($x + $inset) ($y + $inset) ($size - 2 * $inset) ($size - 2 * $inset) (112.0 * $s)
    $g.DrawPath($borderPen, $borderPath)
    $borderPath.Dispose()
  } else {
    $g.DrawRectangle($borderPen, $x + $inset, $y + $inset, $size - 2 * $inset, $size - 2 * $inset)
  }
  $borderPen.Dispose()

  # S ribbon
  $sBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.PointF]::new($x, $y + 124 * $s),
    [System.Drawing.PointF]::new($x, $y + 392 * $s),
    $cyan, $green)
  $sPen = [System.Drawing.Pen]::new($sBrush, [float](64.0 * $s))
  $sPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $sPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $sPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

  $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $path.AddLine($x + 350 * $s, $y + 124 * $s, $x + 230 * $s, $y + 124 * $s)
  $path.AddArc($x + 164 * $s, $y + 124 * $s, 132 * $s, 132 * $s, 270, -180)
  $path.AddLine($x + 230 * $s, $y + 256 * $s, $x + 282 * $s, $y + 256 * $s)
  $path.AddArc($x + 214 * $s, $y + 256 * $s, 136 * $s, 136 * $s, 270, 180)
  $path.AddLine($x + 282 * $s, $y + 392 * $s, $x + 162 * $s, $y + 392 * $s)
  $g.DrawPath($sPen, $path)
  $path.Dispose()
  $sPen.Dispose()
  $sBrush.Dispose()

  # Night-shift indicator dot
  $amberBrush = [System.Drawing.SolidBrush]::new($amber)
  $g.FillEllipse($amberBrush, $x + 405 * $s, $y + 107 * $s, 30 * $s, 30 * $s)
  $amberBrush.Dispose()

  # Verified check badge
  $greenBrush = [System.Drawing.SolidBrush]::new($green)
  $g.FillEllipse($greenBrush, $x + 340 * $s, $y + 340 * $s, 136 * $s, 136 * $s)
  $greenBrush.Dispose()

  $checkPen = [System.Drawing.Pen]::new($ink, [float](18.0 * $s))
  $checkPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $checkPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $checkPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $checkPoints = [System.Drawing.PointF[]]@(
    [System.Drawing.PointF]::new($x + 378 * $s, $y + 404 * $s),
    [System.Drawing.PointF]::new($x + 398 * $s, $y + 424 * $s),
    [System.Drawing.PointF]::new($x + 438 * $s, $y + 380 * $s)
  )
  $g.DrawLines($checkPen, $checkPoints)
  $checkPen.Dispose()
}

function New-IconBitmap([int]$size, [bool]$rounded) {
  $bmp = [System.Drawing.Bitmap]::new($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  if ($rounded) { $g.Clear([System.Drawing.Color]::Transparent) }
  else { $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#0B1220')) }
  Draw-Mark $g 0 0 $size $rounded
  $g.Dispose()
  return $bmp
}

$root = Join-Path $PSScriptRoot '..\docs'

# Standard favicons
$bmp32 = New-IconBitmap 32 $true
$bmp32.Save((Join-Path $root 'assets\favicon-32x32.png'), [System.Drawing.Imaging.ImageFormat]::Png)

$bmp192 = New-IconBitmap 192 $true
$bmp192.Save((Join-Path $root 'assets\favicon-192x192.png'), [System.Drawing.Imaging.ImageFormat]::Png)

$bmp180 = New-IconBitmap 180 $false
$bmp180.Save((Join-Path $root 'assets\apple-touch-icon.png'), [System.Drawing.Imaging.ImageFormat]::Png)

# favicon.ico with an embedded 32x32 PNG
$ms = [System.IO.MemoryStream]::new()
$bmp32.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
$pngBytes = $ms.ToArray()
$ico = [System.IO.MemoryStream]::new()
$bw = [System.IO.BinaryWriter]::new($ico)
$bw.Write([uint16]0)
$bw.Write([uint16]1)
$bw.Write([uint16]1)
$bw.Write([byte]32)
$bw.Write([byte]32)
$bw.Write([byte]0)
$bw.Write([byte]0)
$bw.Write([uint16]1)
$bw.Write([uint16]32)
$bw.Write([uint32]$pngBytes.Length)
$bw.Write([uint32]22)
$bw.Write($pngBytes)
$bw.Flush()
[System.IO.File]::WriteAllBytes((Join-Path $root 'favicon.ico'), $ico.ToArray())
$bw.Dispose(); $ico.Dispose(); $ms.Dispose(); $bmp32.Dispose(); $bmp192.Dispose(); $bmp180.Dispose()

# Open Graph image 1200x630
$og = [System.Drawing.Bitmap]::new(1200, 630)
$g = [System.Drawing.Graphics]::FromImage($og)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

$ogBg = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
  [System.Drawing.PointF]::new(0, 0),
  [System.Drawing.PointF]::new(1200, 630),
  [System.Drawing.ColorTranslator]::FromHtml('#050A14'),
  [System.Drawing.ColorTranslator]::FromHtml('#0D1A30'))
$g.FillRectangle($ogBg, 0, 0, 1200, 630)
$ogBg.Dispose()

Draw-Mark $g 72 96 200 $true

$whiteBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#F8FAFC'))
$cyanBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#38BDF8'))
$slateBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#94A3B8'))
$dimBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#64748B'))

$titleFont = [System.Drawing.Font]::new('Segoe UI', 124, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$tagFont = [System.Drawing.Font]::new('Segoe UI', 36, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$subFont = [System.Drawing.Font]::new('Segoe UI', 26, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$monoFont = [System.Drawing.Font]::new('Consolas', 22, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$badgeFont = [System.Drawing.Font]::new('Segoe UI', 20, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$urlFont = [System.Drawing.Font]::new('Consolas', 18, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)

$g.DrawString('Sidecar', $titleFont, $whiteBrush, 312, 128)
$g.DrawString('AI proposes. Deterministic oracles decide.', $tagFont, $cyanBrush, 316, 286)
$g.DrawString('Verify AI code before it hits main.', $subFont, $slateBrush, 316, 346)

$linePen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml('#1E293B'), 2)
$g.DrawLine($linePen, 72, 460, 1128, 460)

$g.DrawString('$ npx -y @sandip-pathe/sidecar verify --repo .', $monoFont, $cyanBrush, 72, 500)
$g.DrawString('OPEN SOURCE  ' + [char]0x00B7 + '  MIT LICENSE  ' + [char]0x00B7 + '  205 TESTS PASSING', $badgeFont, $dimBrush, 72, 556)

$sf = [System.Drawing.StringFormat]::new()
$sf.Alignment = [System.Drawing.StringAlignment]::Far
$g.DrawString('sandip-pathe.github.io/sidecar-night-shift-hackathon', $urlFont, $slateBrush, [System.Drawing.RectangleF]::new(400, 556, 728, 40), $sf)

$og.Save((Join-Path $root 'assets\og-image.png'), [System.Drawing.Imaging.ImageFormat]::Png)

$sf.Dispose(); $urlFont.Dispose(); $badgeFont.Dispose(); $monoFont.Dispose(); $subFont.Dispose()
$tagFont.Dispose(); $titleFont.Dispose(); $dimBrush.Dispose(); $slateBrush.Dispose()
$cyanBrush.Dispose(); $whiteBrush.Dispose(); $linePen.Dispose(); $g.Dispose(); $og.Dispose()

Get-ChildItem -LiteralPath (Join-Path $root 'assets') | Select-Object Name, Length
Get-Item -LiteralPath (Join-Path $root 'favicon.ico') | Select-Object Name, Length
