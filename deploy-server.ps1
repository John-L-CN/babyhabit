$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = ".\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"
$REMOTE_DIR = "/home/niujuyan/babyhabit-server"

Write-Host "========================================"
Write-Host "  Deploying Backend to Remote Server"
Write-Host "========================================"
Write-Host ""

Write-Host "[1/7] Testing SSH connection..."
ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" "echo 'Connection successful'"
Write-Host "OK" -ForegroundColor Green
Write-Host ""

Write-Host "[2/7] Creating remote directory..."
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "mkdir -p ${REMOTE_DIR}"
Write-Host "OK" -ForegroundColor Green
Write-Host ""

Write-Host "[3/7] Uploading backend code..."
scp -i $KEY_PATH -P $SERVER_PORT -r server\* "${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR}/"
Write-Host "OK" -ForegroundColor Green
Write-Host ""

Write-Host "[4/7] Installing dependencies..."
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "cd ${REMOTE_DIR} && npm install --production"
Write-Host "OK" -ForegroundColor Green
Write-Host ""

Write-Host "[5/7] Creating .env file..."
$envContent = "PORT=3000`nNODE_ENV=production`nJWT_SECRET=babyhabit-secret-key-2024`nWX_APPID=wxc833ef90d2bff1f2`nWX_SECRET=75324092ff4e3257d33a1b451c059301"
$envContent | ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "cat > ${REMOTE_DIR}/.env"
Write-Host "OK" -ForegroundColor Green
Write-Host ""

Write-Host "[6/7] Configuring systemd service..."
$serviceContent = "[Unit]`nDescription=BabyHabit Backend Service`nAfter=network.target`n`n[Service]`nType=simple`nUser=niujuyan`nWorkingDirectory=${REMOTE_DIR}`nExecStart=/usr/bin/node server.js`nRestart=always`nRestartSec=10`nEnvironment=NODE_ENV=production`nEnvironment=PORT=3000`n`n[Install]`nWantedBy=multi-user.target"
$serviceContent | ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "cat > /tmp/babyhabit.service"
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S mv /tmp/babyhabit.service /etc/systemd/system/"
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S chmod 644 /etc/systemd/system/babyhabit.service"
Write-Host "OK" -ForegroundColor Green
Write-Host ""

Write-Host "[7/7] Starting service..."
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl daemon-reload"
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl enable babyhabit.service"
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl restart babyhabit.service"
Write-Host "OK" -ForegroundColor Green
Write-Host ""

Write-Host "Checking service status..."
Start-Sleep -Seconds 3
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl status babyhabit.service --no-pager"
Write-Host ""

Write-Host "========================================"
Write-Host "  Deployment Complete!"
Write-Host "========================================"
Write-Host ""
Write-Host "Service URL: https://${SERVER_HOST}:18443"
Write-Host "Health Check: https://${SERVER_HOST}:18443/api/health"
Write-Host "WeChat Login: https://${SERVER_HOST}:18443/api/auth/wechat"
