# 宝贝习惯养成后端服务

## 本地开发

### 安装依赖
```bash
cd server
npm install
```

### 启动服务
```bash
npm start
```

### 开发模式（自动重启）
```bash
npm run dev
```

## API 接口文档

### 健康检查
- `GET /api/health` - 检查服务状态

### 习惯管理
- `GET /api/habits` - 获取习惯列表
- `POST /api/habits` - 创建习惯
- `PUT /api/habits/:id` - 更新习惯
- `DELETE /api/habits/:id` - 删除习惯

### 打卡记录
- `GET /api/check-records` - 获取打卡记录
- `POST /api/check-records` - 创建打卡记录
- `DELETE /api/check-records/:id` - 删除打卡记录

### 积分记录
- `GET /api/points-records` - 获取积分记录
- `POST /api/points-records` - 创建积分记录

### 兑换物品
- `GET /api/exchange-items` - 获取兑换物品列表
- `POST /api/exchange-items` - 创建兑换物品
- `PUT /api/exchange-items/:id` - 更新兑换物品
- `DELETE /api/exchange-items/:id` - 删除兑换物品

### 兑换记录
- `GET /api/exchange-records` - 获取兑换记录
- `POST /api/exchange-records` - 创建兑换记录
- `PUT /api/exchange-records/:id` - 更新兑换记录

### 用户信息
- `GET /api/user-info` - 获取用户信息
- `PUT /api/user-info` - 更新用户信息

## 服务器部署

### 一键部署（Windows）
在项目根目录运行：
```powershell
.\deploy-server.ps1
```

### 手动部署步骤

1. **上传代码到服务器**
```bash
scp -i .trae/id_ed25519 -P 18444 -r server/* niujuyan@60.223.239.56:/home/niujuyan/babyhabit-server/
```

2. **SSH 连接到服务器**
```bash
ssh -i .trae/id_ed25519 -p 18444 niujuyan@60.223.239.56
```

3. **安装依赖**
```bash
cd /home/niujuyan/babyhabit-server
npm install --production
```

4. **创建 systemd 服务**
```bash
sudo nano /etc/systemd/system/babyhabit.service
```

添加以下内容：
```
[Unit]
Description=BabyHabit Backend Service
After=network.target

[Service]
Type=simple
User=niujuyan
WorkingDirectory=/home/niujuyan/babyhabit-server
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
```

5. **启动服务**
```bash
sudo systemctl daemon-reload
sudo systemctl enable babyhabit.service
sudo systemctl start babyhabit.service
```

6. **检查服务状态**
```bash
sudo systemctl status babyhabit.service
```

7. **查看日志**
```bash
sudo journalctl -u babyhabit.service -f
```

## 服务信息

- **服务器地址**: 60.223.239.56
- **SSH 端口**: 18444
- **服务端口**: 3000
- **API 地址**: http://60.223.239.56:3000
- **健康检查**: http://60.223.239.56:3000/api/health

## 数据存储

数据以 JSON 文件形式存储在 `server/data/` 目录下：
- `habits.json` - 习惯数据
- `check-records.json` - 打卡记录
- `points-records.json` - 积分记录
- `exchange-items.json` - 兑换物品
- `exchange-records.json` - 兑换记录
- `user-info.json` - 用户信息
