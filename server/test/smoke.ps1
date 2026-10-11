$base = 'http://localhost:5000/api'
$results = @()
function Add-Result($id, $name, $ok) {
  $script:results += [pscustomobject]@{ ID = $id; Test = $name; Result = $(if ($ok) { 'PASS' } else { 'FAIL' }) }
}
function Invoke-Api($method, $path, $body, $token) {
  $h = @{}
  if ($token) { $h.Authorization = "Bearer $token" }
  try {
    $p = @{ Method = $method; Uri = "$base$path"; Headers = $h; ContentType = 'application/json'; UseBasicParsing = $true }
    if ($body) { $p.Body = ($body | ConvertTo-Json -Depth 6) }
    $r = Invoke-WebRequest @p
    return @{ Status = [int]$r.StatusCode; Body = ($r.Content | ConvertFrom-Json) }
  } catch {
    $code = 0
    if ($_.Exception.Response) { $code = [int]$_.Exception.Response.StatusCode }
    return @{ Status = $code; Body = $null }
  }
}

$stamp = Get-Date -Format 'HHmmss'
$emailA = "testa$stamp@test.com"
$emailB = "testb$stamp@test.com"
$pw = '12345678'

$r = Invoke-Api 'POST' '/auth/register' @{ name = 'A'; email = $emailA; password = $pw } $null
Add-Result 'T1' 'Register with valid data' ($r.Status -eq 201 -and $r.Body.token)

$r = Invoke-Api 'POST' '/auth/register' @{ name = 'A'; email = $emailA; password = $pw } $null
Add-Result 'T2' 'Same email twice is rejected (409)' ($r.Status -eq 409)

$r = Invoke-Api 'POST' '/auth/register' @{ name = 'X'; email = "short$stamp@test.com"; password = '123' } $null
Add-Result 'T3' 'Short password is rejected (400)' ($r.Status -eq 400)

$r = Invoke-Api 'POST' '/auth/login' @{ email = $emailA; password = 'wrongpass1' } $null
Add-Result 'T4' 'Wrong password is rejected (401)' ($r.Status -eq 401)

$r = Invoke-Api 'POST' '/auth/login' @{ email = $emailA; password = $pw } $null
Add-Result 'T5' 'Login with the right password returns a token' ($r.Status -eq 200 -and $r.Body.token)
$tokenA = $r.Body.token

$r = Invoke-Api 'GET' '/resumes' $null $null
Add-Result 'T6' 'Resumes without a token are rejected (401)' ($r.Status -eq 401)

$resume = @{
  title = 'Test CV'; personal = @{ fullName = 'Test A'; email = $emailA }; summary = 'Student'
  skills = @('JavaScript', 'React', 'Git')
  experience = @(@{ company = 'X'; role = 'Dev'; start = '2024'; end = '2025'; bullets = @('Built a website') })
}
$r = Invoke-Api 'POST' '/resumes' $resume $tokenA
Add-Result 'T7' 'Create a resume' ($r.Status -eq 201 -and $r.Body._id)
$rid = $r.Body._id

$r = Invoke-Api 'GET' "/resumes/$rid" $null $tokenA
Add-Result 'T8' 'Read the resume back (data was saved)' ($r.Status -eq 200 -and $r.Body.title -eq 'Test CV')

$r = Invoke-Api 'POST' '/auth/register' @{ name = 'B'; email = $emailB; password = $pw } $null
$tokenB = $r.Body.token
$r = Invoke-Api 'GET' "/resumes/$rid" $null $tokenB
Add-Result 'T9' 'Another user cannot open this resume (404)' ($r.Status -eq 404)

try {
  $p = Invoke-WebRequest -Uri "$base/pdf/$rid`?template=modern" -Headers @{ Authorization = "Bearer $tokenA" } -UseBasicParsing
  Add-Result 'T10' 'PDF export works' ($p.StatusCode -eq 200 -and "$($p.Headers['Content-Type'])" -like 'application/pdf*')
} catch { Add-Result 'T10' 'PDF export works' $false }

$r = Invoke-Api 'POST' '/ai/analyze' @{ resumeId = $rid; lang = 'en' } $tokenA
Add-Result 'T11' 'AI suggestions endpoint returns suggestions' ($r.Status -eq 200 -and $r.Body.suggestions.Count -ge 1)

$job = 'Junior Full-Stack Developer. 1+ years of experience. Required: JavaScript, React, Node.js, MongoDB, Git. Preferred: TypeScript, Docker. You will build REST API endpoints and work with the team.'
$r = Invoke-Api 'POST' '/match' @{ resumeId = $rid; jobText = $job } $tokenA
Add-Result 'T12' 'Job match returns a score and missing skills' ($r.Status -eq 200 -and $r.Body.score -gt 0 -and ($r.Body.missing -contains 'mongodb'))
$score1 = $r.Body.score

$resume.skills = @('JavaScript', 'React', 'Git', 'Node.js', 'MongoDB')
$null = Invoke-Api 'PUT' "/resumes/$rid" $resume $tokenA
$r = Invoke-Api 'POST' '/match' @{ resumeId = $rid; jobText = $job } $tokenA
Add-Result 'T13' 'Score goes up after adding missing skills' ($r.Body.score -gt $score1)

$r = Invoke-Api 'DELETE' '/auth/me' $null $tokenA
Add-Result 'T14' 'Delete account' ($r.Status -eq 200)
$r = Invoke-Api 'POST' '/auth/login' @{ email = $emailA; password = $pw } $null
Add-Result 'T15' 'Deleted account cannot log in (401)' ($r.Status -eq 401)
$null = Invoke-Api 'DELETE' '/auth/me' $null $tokenB

$results | Format-Table -AutoSize
$pass = ($results | Where-Object { $_.Result -eq 'PASS' }).Count
"Passed $pass of $($results.Count)"
$results | Export-Csv -Path "$PSScriptRoot\results.csv" -NoTypeInformation -Encoding UTF8
