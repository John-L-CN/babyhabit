# 宝贝习惯养成后端部署脚本
# 服务器信息: niujuyan@60.223.239.56:18444

$SERVER_USER = "niujuyan"
$SERVER_HOST = "60.223.239.56"
$SERVER_PORT = "18444"
$KEY_PATH = ".\.trae\id_ed25519"
$SUDO_PASSWORD = "Xinmima123"
$REMOTE_DIR = "/home/niujuyan/babyhabit-server"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  宝贝习惯养成后端部署脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. 测试 SSH 连接
Write-Host "[1/6] 测试 SSH 连接..." -ForegroundColor Yellow
try {
    ssh -i $KEY_PATH -p $SERVER_PORT -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" "echo '连接成功'"
    Write-Host "✅ SSH 连接成功" -ForegroundColor Green
} catch {
    Write-Host "❌ SSH 连接失败" -ForegroundColor Red
    exit 1
}
Write-Host ""

# 2. 创建远程目录
Write-Host "[2/6] 创建远程目录..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "mkdir -p ${REMOTE_DIR}"
Write-Host "✅ 远程目录创建完成" -ForegroundColor Green
Write-Host ""

# 3. 上传后端代码
Write-Host "[3/6] 上传后端代码..." -ForegroundColor Yellow
scp -i $KEY_PATH -P $SERVER_PORT -r server\* "${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR}/"
Write-Host "✅ 代码上传完成" -ForegroundColor Green
Write-Host ""

# 4. 安装依赖
Write-Host "[4/6] 安装 Node.js 依赖..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "cd ${REMOTE_DIR} && npm install --production"
Write-Host "✅ 依赖安装完成" -ForegroundColor Green
Write-Host ""

# 5. 创建 systemd 服务文件
Write-Host "[5/6] 配置 systemd 服务..." -ForegroundColor Yellow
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
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
"@

# 将服务文件内容通过 SSH 写入
$serviceContent | ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "cat > /tmp/babyhabit.service"

# 使用 sudo 移动服务文件并设置权限
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S mv /tmp/babyhabit.service /etc/systemd/system/"
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S chmod 644 /etc/systemd/system/babyhabit.service"
Write-Host "✅ systemd 服务配置完成" -ForegroundColor Green
Write-Host ""

# 6. 启动服务
Write-Host "[6/6] 启动服务..." -ForegroundColor Yellow
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl daemon-reload"
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl enable babyhabit.service"
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl start babyhabit.service"
Write-Host "✅ 服务启动完成" -ForegroundColor Green
Write-Host ""

# 检查服务状态
Write-Host "检查服务状态..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
ssh -i $KEY_PATH -p $SERVER_PORT "${SERVER_USER}@${SERVER_HOST}" "echo '${SUDO_PASSWORD}' | sudo -S systemctl status babyhabit.service --no-pager"
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  部署完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "服务地址: http://${SERVER_HOST}:3000" -ForegroundColor White
Write-Host "健康检查: http://${SERVER_HOST}:3000/api/health" -ForegroundColor White
Write-Host ""
Write-Host "常用命令:" -ForegroundColor Yellow
Write-Host "  查看日志: sudo journalctl -u babyhabit.service -f" -ForegroundColor Gray
Write-Host "  重启服务: sudo systemctl restart babyhabit.service" -ForegroundColor Gray
Write-Host "  停止服务: sudo systemctl stop babyhabit.service" -ForegroundColor Gray
