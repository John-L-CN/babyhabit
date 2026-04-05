# Tasks

- [x] Task 1: 创建主引导页面组件
  - [x] SubTask 1.1: 创建 pages/guide/guide.json 配置文件
  - [x] SubTask 1.2: 创建 pages/guide/guide.wxml 页面结构（滑动卡片、指示点、按钮）
  - [x] SubTask 1.3: 创建 pages/guide/guide.wxss 样式文件
  - [x] SubTask 1.4: 创建 pages/guide/guide.js 逻辑（滑动切换、完成引导、跳转首页）

- [x] Task 2: 注册引导页面到app.json
  - [x] SubTask 2.1: 在 app.json pages 数组中添加引导页面路径

- [x] Task 3: 添加引导状态存储方法
  - [x] SubTask 3.1: 在 storage.js 添加 isGuideCompleted() 方法
  - [x] SubTask 3.2: 在 storage.js 添加 setGuideCompleted() 方法
  - [x] SubTask 3.3: 在 storage.js 添加 isHabitGuideShown() 方法
  - [x] SubTask 3.4: 在 storage.js 添加 setHabitGuideShown() 方法
  - [x] SubTask 3.5: 在 storage.js 添加 isExchangeGuideShown() 方法
  - [x] SubTask 3.6: 在 storage.js 添加 setExchangeGuideShown() 方法
  - [x] SubTask 3.7: 在 storage.js 添加 isWishlistGuideShown() 方法
  - [x] SubTask 3.8: 在 storage.js 添加 setWishlistGuideShown() 方法
  - [x] SubTask 3.9: 在 storage.js 添加 isChildrenGuideShown() 方法
  - [x] SubTask 3.10: 在 storage.js 添加 setChildrenGuideShown() 方法

- [x] Task 4: 修改app.js启动逻辑
  - [x] SubTask 4.1: 在 onLaunch 中判断是否首次启动
  - [x] SubTask 4.2: 首次启动跳转到引导页面，否则正常进入

- [x] Task 5: 在"我的"页面添加帮助入口
  - [x] SubTask 5.1: 在 mine.wxml 添加帮助菜单项
  - [x] SubTask 5.2: 在 mine.js 添加 menuClick 处理帮助点击
  - [x] SubTask 5.3: 点击帮助跳转到引导页面（显示完整内容）

- [x] Task 6: 首次添加习惯引导
  - [x] SubTask 6.1: 在 habit-edit.js onLoad 中判断是否首次添加
  - [x] SubTask 6.2: 首次添加时显示习惯设置引导弹窗
  - [x] SubTask 6.3: 创建引导弹窗组件或使用自定义弹窗

- [x] Task 7: 首次添加商品引导
  - [x] SubTask 7.1: 在 exchange-edit.js onLoad 中判断是否首次添加
  - [x] SubTask 7.2: 首次添加时显示商品设置引导弹窗
  - [x] SubTask 7.3: 创建引导弹窗组件或使用自定义弹窗

- [x] Task 8: 首次使用心愿单引导
  - [x] SubTask 8.1: 在 wishlist.js onLoad 中判断是否首次进入
  - [x] SubTask 8.2: 首次进入时显示心愿单引导弹窗
  - [x] SubTask 8.3: 创建引导弹窗组件或使用自定义弹窗

- [x] Task 9: 首次添加宝贝引导
  - [x] SubTask 9.1: 在 children.js onLoad 中判断是否首次进入
  - [x] SubTask 9.2: 首次进入时显示宝贝管理引导弹窗
  - [x] SubTask 9.3: 创建引导弹窗组件或使用自定义弹窗

# Task Dependencies
- Task 2 依赖 Task 1
- Task 4 依赖 Task 3
- Task 5 依赖 Task 1, Task 2
- Task 6 依赖 Task 3
- Task 7 依赖 Task 3
- Task 8 依赖 Task 3
- Task 9 依赖 Task 3
