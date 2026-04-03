$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"
$CONTAINER_NAME = "babyhabit-backend"
$IMAGE_NAME = "babyhabit-backend"
$BACKEND_PORT = "3003"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Docker Container" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/4] Checking for existing container..." -ForegroundColor Yellow
ssh -i "$KEY_PATH" -p "$SERVER_PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker ps -a --filter name=${CONTAINER_NAME}"
Write-Host ""

Write-Host "[2/4] Removing old container if exists..." -ForegroundColor Yellow
ssh -i "$KEY_PATH" -p "$SERVER_PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker stop ${CONTAINER_NAME} 2>/dev/null || true"
ssh -i "$KEY_PATH" -p "$SERVER_PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker rm ${CONTAINER_NAME} 2>/dev/null || true"
Write-Host "OK Old container removed" -ForegroundColor Green
Write-Host ""

Write-Host "[3/4] Starting new container..." -ForegroundColor Yellow
ssh -i "$KEY_PATH" -p "$SERVER_PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker run -d --name ${CONTAINER_NAME} --restart always -p ${BACKEND_PORT}:3003 -e PORT=3003 -e NODE_ENV=production ${IMAGE_NAME}:latest"
Write-Host "OK Container started" -ForegroundColor Green
Write-Host ""

Write-Host "[4/4] Checking container status..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
ssh -i "$KEY_PATH" -p "$SERVER_PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker ps --filter name=${CONTAINER_NAME}"
Write-Host ""

Write-Host "Testing health endpoint..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
ssh -i "$KEY_PATH" -p "$SERVER_PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "curl -s http://localhost:${BACKEND_PORT}/api/health"
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Container Started Successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend Port: ${BACKEND_PORT}" -ForegroundColor White
Write-Host "Service Address: http://${SERVER_HOST}:${BACKEND_PORT}" -ForegroundColor White
Write-Host "Health Check: http://${SERVER_HOST}:${BACKEND_PORT}/api/health" -ForegroundColor White
