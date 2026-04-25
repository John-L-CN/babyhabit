# Tasks

- [x] Task 1: 从 main 分支创建开发分支
  - [x] SubTask 1.1: 检查当前分支状态
  - [x] SubTask 1.2: 切换到 main 分支并拉取最新代码
  - [x] SubTask 1.3: 创建新的开发分支 fix-bugfix-20250406

- [x] Task 2: 修复引导页每次启动都显示的问题
  - [x] SubTask 2.1: 分析 app.js 中 checkFirstLaunch 的执行时序
  - [x] SubTask 2.2: 修复存储初始化时序问题，确保引导状态检查正确
  - [x] SubTask 2.3: 测试首次启动和非首次启动的行为

- [x] Task 3: 调整引导页跳过按钮位置
  - [x] SubTask 3.1: 修改 guide.wxss 中 .guide-skip 的 top 值
  - [x] SubTask 3.2: 确保跳过按钮不与微信小程序浮窗重叠

- [x] Task 4: 成长界面日历添加今日日期圆圈标记
  - [x] SubTask 4.1: 修改 growth.js 的 updateCalendar 函数，添加 isToday 属性判断
  - [x] SubTask 4.2: 修改 growth.wxml，为今日日期添加 today 样式类
  - [x] SubTask 4.3: 修改 growth.wxss，添加今日日期圆圈样式

- [x] Task 5: 修复打卡后成长界面日历不刷新的问题
  - [x] SubTask 5.1: 修改 growth.js 的 onShow 函数，添加 updateCalendar 调用
  - [x] SubTask 5.2: 测试打卡后切换到成长界面日历是否立即刷新

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1]
- [Task 5] depends on [Task 1]
- [Task 2], [Task 3], [Task 4], [Task 5] 可以并行执行
