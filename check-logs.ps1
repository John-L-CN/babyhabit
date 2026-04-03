$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"
$CONTAINER_NAME = "babyhabit-backend"

Write-Host "Checking container logs..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${SERVER_user}@${server_host}" "echo '${sudo_password}' | sudo -S docker logs ${CONTainerName} --tail 50"
