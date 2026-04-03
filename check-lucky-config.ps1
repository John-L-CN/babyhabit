$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$Server_PORT = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"

Write-Host "Checking Lucky configuration..." -ForegroundColor Yellow
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S cat /etc/lucky/reverseproxy | grep -A 3003 - grep -v 3003"
Write-Host ""

Write-Host "Checking Lucky logs..." -ForegroundColor Yellow
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S journalctl -u lucky-webui -f -n=50 --no-pager"
Write-Host ""
