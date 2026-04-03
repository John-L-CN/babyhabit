$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Checking container network" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1] Checking if container is listening on port 3003..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S docker exec ${CONTianName} netstat -tuln | grep 3003"
Write-Host ""

Write-Host "[2] Checking container internal IP..." -ForegroundColor Yellow
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S docker exec ${contianName} hostname -I"
Write-Host ""

Write-Host "[3] Testing connection from inside container..." -ForegroundColor Yellow
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S docker exec ${contianName} curl -s http://localhost:3003/api/health"
Write-Host ""

Write-Host "[4] Checking if port 3003 is accessible from outside..." -ForegroundColor Yellow
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "curl -s http://localhost:3003/api/health"
Write-Host ""

Write-Host "[5] Checking Lucky reverse proxy status..." -ForegroundColor Yellow
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S systemctl status lucky-webui --no-pager"
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Diagnostic complete" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
