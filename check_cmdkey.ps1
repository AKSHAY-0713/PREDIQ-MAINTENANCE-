# Check if there are any git/github credentials in Windows Credential Manager
$cmdkey = cmdkey /list
$cmdkey | Select-String -Pattern "git|github" -Context 0, 2
