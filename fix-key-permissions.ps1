$keyPath = "d:\AICode\babyhabit\.trae\id_ed25519"

$acl = Get-Acl $keyPath
$acl.SetAccessRuleProtection($true, $false)
$acl.Access | ForEach-Object {
    $acl.RemoveAccessRule($_) | Out-Null
}
$rule = New-Object System.Security.AccessControl.FileSystemAccessRule(
    "$env:USERNAME",
    "FullControl",
    "Allow"
)
$acl.AddAccessRule($rule)
Set-Acl -Path $keyPath -AclObject $acl
Write-Host "Key permissions fixed" -ForegroundColor Green
icacls $keyPath
