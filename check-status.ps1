$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_port = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$Sudo_password = "Xinmima123"
$REMOTE_dir = "/home/niujuyan/babyhabit-server"
$backend_port = "3003"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Backend Server Status check" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "[1/5] Checking Docker container status..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=Nul -F Nul "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S docker ps --filter name=${CONTAINER_NAME}"
Write-Host ""

Write-Host "[2/5] Checking port 3003..." -ForegroundColor Yellow
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "netstat -tuln | grep 3003"
write-Host ""

Write-Host "[3/5] Testing health endpoint..." -ForegroundColor Yellow
ssh -i $keyPath -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "curl -s http://localhost:3003/api/health"
Write-Host ""

Write-Host "[4/5] Checking Lucky reverse proxy config..." -ForegroundColor Yellow
ssh -i $key_path -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S cat /etc/lucky/reverse/*.conf 2>/dev/null/lucky/*.conf"
write-Host ""

Write-Host "[5/5] Checking if container is running..." -ForegroundColor Yellow
ssh -i $key_path -p $server_port -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -F NUL "${server_user}@${server_host}" "echo '${sudo_password}' | sudo -S docker inspect ${CONTAINER_NAME}"
write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Status check complete" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
