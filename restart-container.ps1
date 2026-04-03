$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"
$ContainerName = "babyhabit-backend"
$ImageName = "babyhabit-backend"
$BACKEndPort = "3003"

Write-Host "Rebuilding and restarting container..." -ForegroundColor Yellow
Write-Host ""

Write-Host "[1/6] Stopping and removing old container..." -ForegroundColor Yellow
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S docker stop ${containerName} 2>/dev/null || true"
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S docker rm ${containerName}"
Write-Host "OK Old container removed" -ForegroundColor Green
Write-Host ""

Write-Host "[2/6] Building and starting new container..." -ForegroundColor Yellow
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S docker run -d --name ${containerName} --restart always -p ${backEndPort}:3003 -e PORT=3003 ${imageName}:latest"
Write-Host "OK Container started" -ForegroundColor Green
Write-Host ""

Write-Host "[3/6] Checking container status..." -ForegroundColor Yellow
Start-sleep -seconds 3
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S docker ps --filter name=${containerName}"
Write-Host ""

Write-Host "[4/6] Testing health endpoint..." -ForegroundColor Yellow
Start-sleep -seconds 3
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "curl -s http://localhost:3003/api/health"
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Container restarted successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
