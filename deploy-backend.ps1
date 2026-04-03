$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"
$REMOTE_DIR = "/home/niujuyan/babyhabit-server"
$BACKEND_PORT = "3002"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Baby Habit Backend Deployment" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/10] Installing Node.js and npm..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S apt-get update"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S apt-get install -y nodejs npm"
Write-Host "OK Node.js and npm installed" -ForegroundColor Green
Write-Host ""

Write-Host "[2/10] Testing SSH connection..." -ForegroundColor Yellow
try {
    ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo 'Connection successful'"
    Write-Host "OK SSH connection successful" -ForegroundColor Green
} catch {
    Write-Host "ERROR SSH connection failed" -ForegroundColor Red
    exit 1
}
Write-Host ""

Write-Host "[3/10] Creating remote directory with proper permissions..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S mkdir -p ${REMOTE_DIR}"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S chown -R niujuyan:Users ${REMOTE_DIR}"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S chmod -R 755 ${REMOTE_DIR}"
Write-Host "OK Remote directory created" -ForegroundColor Green
Write-Host ""

Write-Host "[4/10] Uploading backend code..." -ForegroundColor Yellow
$tempDir = "d:\AICode\babyhabit\temp-server"
if (Test-Path $tempDir) {
    Remove-Item -Recurse -Force $tempDir
}
New-Item -ItemType Directory -Path $tempDir | Out-Null
Copy-Item -Recurse -Force "server\*" $tempDir

$files = Get-ChildItem -Path $tempDir -Recurse -File
foreach ($file in $files) {
    $relativePath = $file.FullName.Substring($tempDir.Length + 1)
    $remotePath = "${REMOTE_DIR}/${relativePath}"
    $remoteDir = Split-Path $remotePath -Parent
    
    ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "mkdir -p '${remoteDir}'"
    scp -i $KEY_PATH -P $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL $file.FullName "${SERVER_USER}@${SERVER_HOST}:${remotePath}"
}

Remove-Item -Recurse -Force $tempDir
Write-Host "OK Code uploaded" -ForegroundColor Green
Write-Host ""

Write-Host "[5/10] Installing Node.js dependencies..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "cd ${REMOTE_DIR} && npm install --production"
Write-Host "OK Dependencies installed" -ForegroundColor Green
Write-Host ""

Write-Host "[6/10] Creating .env file..." -ForegroundColor Yellow
$envContent = "PORT=${BACKEND_PORT}`nNODE_ENV=production"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${envContent}' > ${REMOTE_DIR}/.env"
Write-Host "OK .env file created" -ForegroundColor Green
Write-Host ""

Write-Host "[7/10] Creating data directory..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "mkdir -p ${REMOTE_DIR}/data"
Write-Host "OK Data directory created" -ForegroundColor Green
Write-Host ""

Write-Host "[8/10] Configuring systemd service..." -ForegroundColor Yellow
$nodePath = "/usr/bin/node"
Write-Host "Node.js path: $nodePath" -ForegroundColor Gray

$serviceContent = @"
[Unit]
Description=BabyHabit Backend Service
After=network.target

[Service]
Type=simple
User=niujuyan
WorkingDirectory=${REMOTE_DIR}
ExecStart=${nodePath} server.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=${BACKEND_PORT}

[Install]
WantedBy=multi-user.target
"@

$serviceContent | ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "cat > /tmp/babyhabit.service"

ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S mv /tmp/babyhabit.service /etc/systemd/system/"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S chmod 644 /etc/systemd/system/babyhabit.service"
Write-Host "OK systemd service configured" -ForegroundColor Green
Write-Host ""

Write-Host "[9/10] Starting service..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl daemon-reload"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl enable babyhabit.service"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl start babyhabit.service"
Write-Host "OK Service started" -ForegroundColor Green
Write-Host ""

Write-Host "[10/10] Checking service status..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl status babyhabit.service --no-pager"
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Deployment Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend Port: ${BACKEND_PORT}" -ForegroundColor White
Write-Host "Service Address: http://${SERVER_HOST}:${BACKEND_PORT}" -ForegroundColor White
Write-Host "Health Check: http://${SERVER_HOST}:${BACKEND_PORT}/api/health" -ForegroundColor White
Write-Host ""
Write-Host "Common Commands:" -ForegroundColor Yellow
Write-Host "  View logs: sudo journalctl -u babyhabit.service -f" -ForegroundColor Gray
Write-Host "  Restart service: sudo systemctl restart babyhabit.service" -ForegroundColor Gray
Write-Host "  Stop service: sudo systemctl stop babyhabit.service" -ForegroundColor Gray
