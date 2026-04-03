$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"

Write-Host "检查服务器端口占用情况..." -ForegroundColor Yellow

$checkPorts = "netstat -tuln | grep LISTEN"

ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" $checkPorts
