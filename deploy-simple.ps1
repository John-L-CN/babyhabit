$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = "d:\AICode\babyhabit\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"
$REMOTE_DIR = "/home/niujuyan/babyhabit-server"
$BACKEND_PORT = "3002"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Simple Backend Deployment" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/6] Preparing remote directory..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S rm -rf ${REMOTE_DIR}"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S mkdir -p ${REMOTE_DIR}"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S chown -R niujuyan:Users ${REMOTE_DIR}"
Write-Host "OK Directory prepared" -ForegroundColor Green
Write-Host ""

Write-Host "[2/6] Uploading essential files..." -ForegroundColor Yellow
$filesToUpload = @(
    "server\server.js",
    "server\package.json",
    "server\data-store.js"
)

foreach ($file in $filesToUpload) {
    $fileName = Split-Path $file -Leaf
    scp -i $KEY_PATH -P $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL $file "${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR}/${fileName}"
}
Write-Host "OK Files uploaded" -ForegroundColor Green
Write-Host ""

Write-Host "[3/6] Installing dependencies..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "cd ${REMOTE_DIR} && npm install --production"
Write-Host "OK Dependencies installed" -ForegroundColor Green
Write-Host ""

Write-Host "[4/6] Creating .env file..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo 'PORT=${BACKEND_PORT}' > ${REMOTE_DIR}/.env && echo 'NODE_ENV=production' >> ${REMOTE_DIR}/.env"
Write-Host "OK .env file created" -ForegroundColor Green
Write-Host ""

Write-Host "[5/6] Configuring systemd service..." -ForegroundColor Yellow
$serviceContent = @"
[Unit]
Description=BabyHabit Backend Service
After=network.target

[Service]
Type=simple
User=niujuyan
WorkingDirectory=${REMOTE_DIR}
ExecStart=/usr/bin/node server.js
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
Write-Host "OK Service configured" -ForegroundColor Green
Write-Host ""

Write-Host "[6/6] Starting service..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl daemon-reload"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl enable babyhabit.service"
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl restart babyhabit.service"
Write-Host "OK Service started" -ForegroundColor Green
Write-Host ""

Write-Host "Checking service status..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -F NUL "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl status babyhabit.service --no-pager -l"
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Deployment Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend Port: ${BACKEND_PORT}" -ForegroundColor White
Write-Host "You can configure reverse proxy to: http://127.0.0.1:${BACKEND_PORT}" -ForegroundColor White
Write-Host ""
Write-Host "Test with: curl http://${SERVER_HOST}:${BACKEND_PORT}/api/health" -ForegroundColor Yellow
