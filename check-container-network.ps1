$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"
$CONTAINER_NAME = "babyhabit-backend"

Write-Host "Checking container network configuration..." -ForegroundColor Yellow
ssh -i "$KEY_PATH" -p "$SERVER_PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "docker inspect ${CONTAINER_NAME}"
Write-Host ""

Write-Host "Testing container network connectivity..." -ForegroundColor Yellow
ssh -i "$KEY_PATH" -p "$SERVER_PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "docker exec ${CONTAINER_NAME} ping -c 1 127.0.0.1 -c 3"
Write-Host ""

Write-Host "Checking container logs..." -ForegroundColor Yellow
ssh -i "$KEY_PATH" -p "$SERVER_PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker logs ${CONTAINER_NAME} --tail 20"
Write-Host ""
