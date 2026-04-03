# 宝贝习惯养成小程序 - 改进实施计划

## [ ] 任务 1：修改 mine 图标为小姑娘
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 将 images/ 目录下的 mine.svg 和 mine-active.svg 中的图标从 👤 改为 👧
- **Success Criteria**:
  - mine.svg 和 mine-active.svg 文件中的图标更新为小姑娘表情
- **Test Requirements**:
  - `programmatic` TR-1.1: 检查 SVG 文件内容确认图标已更新为 👧
  - `human-judgement` TR-1.2: 视觉验证图标显示正确

## [ ] 任务 2：将 SVG 图标转换为 PNG 格式
- **Priority**: P0
- **Depends On**: 任务 1
- **Description**: 
  - 创建或修改转换脚本，将 images/ 目录下的所有 SVG 图标转换为 PNG 格式（81px × 81px）
  - 确保生成的 PNG 文件命名正确：home.png, home-active.png, habit.png, habit-active.png, exchange.png, exchange-active.png, growth.png, growth-active.png, mine.png, mine-active.png
- **Success Criteria**:
  - images/ 目录下存在所有必需的 PNG 图标文件
  - PNG 图标尺寸正确（81px × 81px）
- **Test Requirements**:
  - `programmatic` TR-2.1: 检查 images/ 目录下存在 10 个 PNG 图标文件
  - `programmatic` TR-2.2: 验证 PNG 文件尺寸为 81px × 81px
  - `human-judgement` TR-2.3: 视觉验证图标质量良好

## [ ] 任务 3：更新 app.json 配置导航栏图标
- **Priority**: P0
- **Depends On**: 任务 2
- **Description**: 
  - 修改 app.json 中的 tabBar 配置，为每个导航项添加 iconPath 和 selectedIconPath
- **Success Criteria**:
  - app.json 中的 tabBar 配置已更新，包含所有图标路径
- **Test Requirements**:
  - `programmatic` TR-3.1: 检查 app.json 中每个 tabBar 项都有 iconPath 和 selectedIconPath
  - `human-judgement` TR-3.2: 在微信开发者工具中验证导航栏图标显示正确

## [ ] 任务 4：创建 Node.js 后端服务（使用 Express）
- **Priority**: P1
- **Depends On**: None
- **Description**: 
  - 创建 server/ 目录
  - 初始化 Node.js 项目（package.json）
  - 创建 Express 后端服务
  - 实现数据存储 API（习惯、打卡记录、积分、兑换等）
  - 使用简单的文件存储或 SQLite 数据库
- **Success Criteria**:
  - 后端服务能够正常启动
  - 提供完整的 RESTful API 接口
  - 数据能够正确持久化
- **Test Requirements**:
  - `programmatic` TR-4.1: 后端服务能在本地成功启动
  - `programmatic` TR-4.2: 测试 API 接口正常响应
  - `human-judgement` TR-4.3: 验证数据持久化功能正常

## [ ] 任务 5：部署后端到服务器
- **Priority**: P1
- **Depends On**: 任务 4
- **Description**: 
  - 使用 SSH 连接到服务器（niujuyan@60.223.239.56:18444）
  - 上传后端代码到服务器
  - 安装依赖并启动服务
  - 配置服务自启动（可选）
  - 服务器信息：
    - 地址：60.223.239.56:18444
    - 用户：niujuyan
    - 密钥：id_ed25519
    - sudo 密码：Xinmima123
- **Success Criteria**:
  - 后端服务在服务器上成功运行
  - 服务可从外部访问
- **Test Requirements**:
  - `programmatic` TR-5.1: 成功通过 SSH 连接到服务器
  - `programmatic` TR-5.2: 后端服务在服务器上成功启动
  - `programmatic` TR-5.3: 从本地测试服务器 API 可访问
