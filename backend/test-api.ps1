# Zhao Guoqing 24002120201 - Stage 1 API self test (ASCII only for PowerShell 5 compatibility)
$ErrorActionPreference = 'Continue'

function Invoke-ZhaoApi {
  param(
    [string]$Name,
    [string]$Url,
    [string]$Method = 'GET',
    $Body = $null,
    [string]$Token = ''
  )
  $headers = @{}
  if ($Token) { $headers['Authorization'] = "Bearer $Token" }
  try {
    if ($null -ne $Body) {
      $r = Invoke-RestMethod -Uri $Url -Method $Method -Headers $headers -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes(($Body | ConvertTo-Json -Depth 6)))
    } else {
      $r = Invoke-RestMethod -Uri $Url -Method $Method -Headers $headers
    }
    $json = $r | ConvertTo-Json -Depth 2 -Compress
    if ($json.Length -gt 200) { $json = $json.Substring(0, 200) + '...' }
    Write-Host ("[" + $Name + "] code=" + $r.code + " msg=" + $r.message + " :: " + $json)
    return $r
  } catch {
    Write-Host ("[" + $Name + "] ERROR " + $_.Exception.Message)
    return $null
  }
}

$base = 'http://localhost:3000'

Write-Output '===== public endpoints ====='
Invoke-ZhaoApi -Name 'movies/list' -Url "$base/api/movies/list?page=1&size=2" | Out-Null
Invoke-ZhaoApi -Name 'movies/detail' -Url "$base/api/movies/detail?id=1" | Out-Null
Invoke-ZhaoApi -Name 'movies/search' -Url "$base/api/movies/search?kw=%E4%B8%9C%E9%87%8E&page=1" | Out-Null
Invoke-ZhaoApi -Name 'movies/genres' -Url "$base/api/movies/genres" | Out-Null
Invoke-ZhaoApi -Name 'movies/hot' -Url "$base/api/movies/hot?limit=3" | Out-Null
Invoke-ZhaoApi -Name 'books/list' -Url "$base/api/books/list?page=1&size=2" | Out-Null
Invoke-ZhaoApi -Name 'books/detail' -Url "$base/api/books/detail?id=2" | Out-Null
Invoke-ZhaoApi -Name 'books/search' -Url "$base/api/books/search?kw=%E4%BD%99%E5%8D%8E" | Out-Null
Invoke-ZhaoApi -Name 'user/captcha' -Url "$base/api/user/captcha" | Out-Null
Invoke-ZhaoApi -Name 'review/list' -Url "$base/api/review/list?type=movie&id=1" | Out-Null

Write-Output ''
Write-Output '===== protected endpoints without token (expect 401) ====='
Invoke-ZhaoApi -Name 'favorite/list-noToken' -Url "$base/api/favorite/list" | Out-Null
Invoke-ZhaoApi -Name 'admin/stat-noToken' -Url "$base/api/admin/stat/overview" | Out-Null
Invoke-ZhaoApi -Name 'admin/movies-noToken' -Url "$base/api/admin/movies?page=1" | Out-Null

Write-Output ''
Write-Output '===== auth flow ====='
$newUser = 'zhaot' + (Get-Random -Minimum 1000 -Maximum 9999)
Invoke-ZhaoApi -Name 'user/register' -Url "$base/api/user/register" -Method 'POST' -Body @{
  username = $newUser; password = 'zhao123456'; nickname = 'api test user'; email = 'test@demo.cn'; phone = '13900000009'
} | Out-Null

$captchaBad = Invoke-RestMethod -Uri "$base/api/user/captcha"
Invoke-ZhaoApi -Name 'user/login-wrongCaptcha' -Url "$base/api/user/login" -Method 'POST' -Body @{
  username = 'admin'; password = '123456'; captcha_id = $captchaBad.data.captcha_id; captcha_code = '0000'
} | Out-Null

$captcha = Invoke-RestMethod -Uri "$base/api/user/captcha"
$codes = ([regex]::Matches($captcha.data.svg, '>([A-Z0-9]{1})</text>') | ForEach-Object { $_.Groups[1].Value }) -join ''
Write-Output ("[captcha] parsed code = " + $codes)
$loginOk = Invoke-ZhaoApi -Name 'user/login-admin' -Url "$base/api/user/login" -Method 'POST' -Body @{
  username = 'admin'; password = '123456'; captcha_id = $captcha.data.captcha_id; captcha_code = $codes
}
$token = ''
if ($loginOk -and $loginOk.data) { $token = $loginOk.data.token }
if ($token) { Write-Output ("[token] " + $token.Substring(0, 40) + '...') } else { Write-Output '[token] MISSING' }

Write-Output ''
Write-Output '===== endpoints with token ====='
Invoke-ZhaoApi -Name 'user/info' -Url "$base/api/user/info" -Token $token | Out-Null
Invoke-ZhaoApi -Name 'favorite/toggle-add' -Url "$base/api/favorite/toggle" -Method 'POST' -Body @{ id = 3; type = 'movie' } -Token $token | Out-Null
Invoke-ZhaoApi -Name 'favorite/check' -Url "$base/api/favorite/check?type=movie&id=3" -Token $token | Out-Null
Invoke-ZhaoApi -Name 'favorite/list' -Url "$base/api/favorite/list?type=movie&page=1&size=5" -Token $token | Out-Null
Invoke-ZhaoApi -Name 'review/add' -Url "$base/api/review/add" -Method 'POST' -Body @{ id = 3; type = 'movie'; score = 5; content = 'api self test review content over five chars' } -Token $token | Out-Null
Invoke-ZhaoApi -Name 'admin/stat' -Url "$base/api/admin/stat/overview" -Token $token | Out-Null
Invoke-ZhaoApi -Name 'admin/movies-kw' -Url "$base/api/admin/movies?page=1&size=3&kw=%E8%82%96%E7%94%B3%E5%85%8B" -Token $token | Out-Null
Invoke-ZhaoApi -Name 'admin/books' -Url "$base/api/admin/books?page=1&size=3" -Token $token | Out-Null
Invoke-ZhaoApi -Name 'admin/users' -Url "$base/api/admin/users?page=1&size=3" -Token $token | Out-Null
Invoke-ZhaoApi -Name 'admin/movies-add' -Url "$base/api/admin/movies" -Method 'POST' -Body @{ title = 'api test movie'; director = 'zhao'; year = 2026; genres = 'drama'; rating = 8.8 } -Token $token | Out-Null
Invoke-ZhaoApi -Name 'chat/ai' -Url "$base/api/chat/ai" -Method 'POST' -Body @{ message = 'recommend movies' } | Out-Null
