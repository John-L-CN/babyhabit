# 宝贝习惯养成 - 微信小程序

一款面向儿童的 habit tracking 应用，支持多儿童管理、习惯打卡、积分奖励系统和兑换商城。

## 功能特性

### 核心功能
- **多儿童管理** - 支持多个孩子独立数据存储
- **习惯打卡** - 每日习惯追踪与打卡
- **积分系统** - 打卡获取积分，连续打卡获得额外奖励
- **兑换商城** - 使用积分兑换奖励
- **成长统计** - 连续打卡记录、成就徽章

### 业务规则
- 每日习惯打卡可获得积分
- 周全勤奖励 70 积分
- 部分兑换商品根据连续打卡天数解锁
- 支持每周/每月购买限制

## 技术栈

- 微信小程序原生框架（无外部 UI 框架）
- 本地存储（wx.setStorageSync）
- Express 后端（可选，用于未来云同步）

## 项目结构

```
babyhabit/
├── app.js                    # 小程序入口
├── app.json                  # 全局配置
├── pages/                    # 页面目录
│   ├── home/                 # 首页 - 今日习惯、打卡
│   ├── habit/                # 习惯管理
│   ├── habit-edit/           # 习惯编辑
│   ├── exchange/             # 兑换商城
│   ├── exchange-edit/        # 兑换商品编辑
│   ├── exchange-records/     # 兑换记录
│   ├── growth/               # 成长统计
│   ├── mine/                 # 我的页面
│   ├── children/             # 儿童管理
│   ├── settings/             # 设置
│   ├── points/               # 积分详情
│   ├── wishlist/             # 心愿单
│   ├── goal/                 # 目标
│   ├── guide/                # 新手引导
│   └── admin/                # 管理面板
├── utils/                    # 工具函数
│   ├── storage.js            # 本地存储封装
│   ├── business.js           # 核心业务逻辑
│   ├── api.js                # API 接口
│   ├── sync.js               # 同步功能
│   └── util.js               # 通用工具
├── images/                   # 页面图标资源
└── server/                   # 可选 Express 后端
```

## 快速开始

### 方式一：微信开发者工具

1. 打开 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 选择"导入项目"
3. 选择项目目录
4. 填写 AppID（可使用测试号）
5. 点击导入即可

### 方式二：命令行开发

```bash
# 克隆项目
git clone https://github.com/John-L-CN/babyhabit.git
cd babyhabit

# 启动开发服务器（需安装微信开发者工具 CLI）
```

## 页面说明

| 页面 | 功能 |
|------|------|
| 首页 | 今日习惯、快捷打卡、积分显示 |
| 习惯 | 习惯列表、添加/编辑/删除习惯 |
| 兑换 | 奖励商城、积分兑换 |
| 成长 | 统计图表、连续打卡、成就徽章 |
| 我的 | 儿童切换、设置、关于 |

## 数据存储

所有数据使用微信本地存储 `wx.setStorageSync`，按儿童 ID 隔离数据：

- `child_{id}_habits` - 习惯数据
- `child_{id}_checkins` - 打卡记录
- `child_{id}_exchanges` - 兑换记录
- `child_{id}_settings` - 设置数据

## 可选后端

`server/` 目录下提供了简单的 Express 服务器，用于未来云同步功能（当前未使用）。

```bash
cd server
npm install
npm start  # 运行在 3000 端口
```

## 开发命令

```bash
# 转换 SVG 图标为 PNG
npm run convert-icons
```

## License

MIT License - 详见 [LICENSE](LICENSE) 文件
