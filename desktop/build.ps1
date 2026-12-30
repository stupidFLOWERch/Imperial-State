# 重新打包 exe：改完 index.html、css、js 或 assets 后运行一次。只用 Windows 自带的编译器
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot; $root = Split-Path $here; $lib = "$here\lib"; $ico = "$here\icon.ico"; $exe = "$root\皇国 万古帝域.exe"
if (-not (Test-Path $ico)) {
  Add-Type -AssemblyName System.Drawing
  $pngs = foreach ($s in 256, 64, 48, 32, 16) {
    $b = New-Object Drawing.Bitmap $s, $s; $g = [Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'; $g.ScaleTransform($s / 256, $s / 256)
    $bg = New-Object Drawing.Drawing2D.GraphicsPath; $bg.AddArc(8, 8, 90, 90, 180, 90); $bg.AddArc(158, 8, 90, 90, 270, 90); $bg.AddArc(158, 158, 90, 90, 0, 90); $bg.AddArc(8, 158, 90, 90, 90, 90); $bg.CloseFigure()
    $g.FillPath((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(24, 40, 50))), $bg)
    $gp = New-Object Drawing.Drawing2D.GraphicsPath; $gp.AddEllipse(18, 40, 220, 210); $gl = New-Object Drawing.Drawing2D.PathGradientBrush $gp; $gl.CenterColor = [Drawing.Color]::FromArgb(190, 255, 200, 100); $gl.SurroundColors = @([Drawing.Color]::FromArgb(0, 255, 200, 100)); $g.FillPath($gl, $gp)
    $f = New-Object Drawing.Drawing2D.GraphicsPath
    $f.AddBezier(104, 26, 172, 60, 206, 108, 204, 154); $f.AddBezier(204, 154, 202, 202, 168, 226, 128, 226); $f.AddBezier(128, 226, 84, 226, 52, 198, 52, 154); $f.AddBezier(52, 154, 52, 112, 118, 92, 104, 26); $f.CloseFigure()
    $g.FillPath((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(255, 250, 232))), $f); $g.DrawPath((New-Object Drawing.Pen ([Drawing.Color]::FromArgb(217, 154, 60)), 9), $f)
    $k = New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(58, 42, 34)); $g.FillEllipse($k, 98, 144, 18, 26); $g.FillEllipse($k, 148, 144, 18, 26)
    $g.Dispose(); $m = New-Object IO.MemoryStream; $b.Save($m, [Drawing.Imaging.ImageFormat]::Png); , @($s, $m.ToArray())
  }
  $o = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter $o; $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$pngs.Count); $at = 6 + 16 * $pngs.Count
  foreach ($q in $pngs) { $d = [byte]($q[0] % 256); $w.Write($d); $w.Write($d); $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$q[1].Length); $w.Write([uint32]$at); $at += $q[1].Length }
  foreach ($q in $pngs) { $w.Write([byte[]]$q[1]) }
  [IO.File]::WriteAllBytes($ico, $o.ToArray())
}
# css、js 和 assets 里的每个文件都打包进去，资源名用相对路径，例如 js/main.js
$web = Get-ChildItem "$root\css", "$root\js", "$root\assets" -Recurse -File -Include *.css, *.js, *.webp, *.png, *.jpg | ForEach-Object { "/res:$($_.FullName),$($_.FullName.Substring($root.Length + 1).Replace('\', '/'))" }
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$a = @('/nologo', '/utf8output', '/codepage:65001', '/target:winexe', '/platform:x64', '/optimize+', "/out:$exe", "/win32icon:$ico", "/win32manifest:$here\app.manifest",
  "/r:$lib\Microsoft.Web.WebView2.Core.dll", "/r:$lib\Microsoft.Web.WebView2.WinForms.dll", '/r:System.Windows.Forms.dll', '/r:System.Drawing.dll',
  "/res:$root\index.html,index.html") + $web + ('Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll', 'WebView2Loader.dll' | ForEach-Object { "/res:$lib\$_,$_" }) + "$here\Program.cs"
# 游戏正开着时不能覆盖 exe：先把旧的挪到 desktop\old，下次打包再清掉
$old = "$here\old"; if (Test-Path $old) { Remove-Item "$old\*.exe" -Force -ErrorAction SilentlyContinue }
if (Test-Path $exe) { try { [IO.File]::Open($exe, 'Open', 'ReadWrite', 'None').Close() } catch { New-Item -ItemType Directory -Force $old | Out-Null; Move-Item $exe "$old\$(Get-Date -Format yyyyMMddHHmmss).exe" } }
& $csc $a
if ($LASTEXITCODE) { throw '打包失败' }
Get-Item $exe | Select-Object Name, Length
