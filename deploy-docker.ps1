$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"
$BACKEND_PORT = "3003"
$IMAGE_NAME = "babyhabit-backend"
$CONTAINER_NAME = "babyhabit-backend"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Docker Deployment" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/6] Building Docker image..." -ForegroundColor Yellow
Set-Location "d:\AICode\babyhabit\server"
docker build -t ${IMAGE_NAME}:latest .
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR Failed to build Docker image" -ForegroundColor Red
    exit 1
}
Write-Host "OK Docker image built" -ForegroundColor Green
Write-Host ""

Write-Host "[2/6] Saving Docker image to file..." -ForegroundColor Yellow
docker save -o "${IMAGE_NAME}.tar" ${IMAGE_NAME}:latest
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR Failed to save Docker image" -ForegroundColor Red
    exit 1
}
Write-Host "OK Docker image saved" -ForegroundColor Green
Write-Host ""

Write-Host "[3/6] Uploading Docker image to server..." -ForegroundColor Yellow
scp -i $KEY_PATH -P $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${IMAGE_NAME}.tar" "${SERVER_USER}@${SERVER_HOST}:/tmp/"
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR Failed to upload Docker image" -ForegroundColor Red
    exit 1
}
Write-Host "OK Docker image uploaded" -ForegroundColor Green
Write-Host ""

Write-Host "[4/6] Loading Docker image on server..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker load -i /tmp/${IMAGE_NAME}.tar"
Write-Host "OK Docker image loaded" -ForegroundColor Green
Write-Host ""

Write-Host "[5/6] Stopping and removing old container..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker stop ${CONTAINER_NAME} 2>/dev/null || true"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker rm ${CONTAINER_NAME} 2>/dev/null || true"
Write-Host "OK Old container removed" -ForegroundColor Green
Write-Host ""

Write-Host "[6/6] Starting new container..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker run -d --name ${CONTAINER_NAME} --restart always -p ${BACKEND_PORT}:3003 -e NODE_ENV=production ${IMAGE_NAME}:latest"
Write-Host "OK Container started" -ForegroundColor Green
Write-Host ""

Write-Host "Cleaning up..." -ForegroundColor Yellow
Remove-Item "${IMAGE_NAME}.tar" -Force
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "rm /tmp/${IMAGE_NAME}.tar"
Write-Host ""

Write-Host "Checking container status..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S docker ps -a | grep ${CONTAINER_NAME}"
Write-Host ""

Write-Host "Testing health endpoint..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "curl -s http://localhost:${BACKEND_PORT}/api/health"
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Deployment Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend Port: ${BACKEND_PORT}" -ForegroundColor White
Write-Host "Service Address: http://${SERVER_HOST}:${BACKEND_PORT}" -ForegroundColor White
Write-Host "Health Check: http://${SERVER_HOST}:${BACKEND_PORT}/api/health" -ForegroundColor White
Write-Host ""
Write-Host "Reverse Proxy Config:" -ForegroundColor Yellow
Write-Host "  Target: http://127.0.0.1:${BACKEND_PORT}" -ForegroundColor Gray
Write-Host ""
Write-Host "Docker Commands:" -ForegroundColor Yellow
Write-Host "  View logs: sudo docker logs -f ${CONTAINER_NAME}" -ForegroundColor Gray
Write-Host "  Restart: sudo docker restart ${CONTAINER_NAME}" -ForegroundColor Gray
Write-Host "  Stop: sudo docker stop ${CONTAINER_NAME}" -ForegroundColor Gray
