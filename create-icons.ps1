Add-Type -AssemblyName System.Drawing

$sizes = @(16, 48, 128)
foreach ($size in $sizes) {
    $bitmap = New-Object System.Drawing.Bitmap($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.Clear([System.Drawing.Color]::FromArgb(138, 92, 246))
    $bitmap.Save("assets\icons\icon$size.png", [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
    $graphics.Dispose()
}

Write-Host "Icons created successfully"
