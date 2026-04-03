# 宝贝习惯养成小程序 - 优化实施计划

## [x] Task 1: 恢复习惯页面新增习惯按钮
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 在习惯页面添加浮动新增按钮或固定位置的新增按钮
  - 实现点击跳转到 habit-edit 页面的功能
- **Acceptance Criteria Addressed**: [AC-1]
- **Test Requirements**:
  - `programmatic` TR-1.1: 习惯页面有可点击的新增按钮
  - `programmatic` TR-1.2: 点击按钮成功跳转到 habit-edit 页面
- **Notes**: 参考原来的习惯页面设计

## [x] Task 2: 实现习惯连续打卡天数计算功能
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 在 business.js 中添加计算习惯连续打卡天数的函数
  - 支持查询每个习惯的连续打卡天数
- **Acceptance Criteria Addressed**: [AC-2]
- **Test Requirements**:
  - `programmatic` TR-2.1: 有函数可以计算习惯连续打卡天数
  - `programmatic` TR-2.2: 连续打卡中断后正确重置计数

## [x] Task 3: 在习惯卡片上显示连续打卡天数
- **Priority**: P0
- **Depends On**: Task 2
- **Description**: 
  - 修改 habit.wxml 在习惯卡片上显示连续打卡天数
  - 优化 habit.wxss 样式，使天数显示美观
- **Acceptance Criteria Addressed**: [AC-2]
- **Test Requirements**:
  - `programmatic` TR-3.1: 习惯卡片显示连续打卡天数
  - `human-judgement` TR-3.2: 天数显示位置美观协调

## [x] Task 4: 优化习惯页面顶部UI设计
- **Priority**: P1
- **Depends On**: None
- **Description**: 
  - 重新设计习惯页面顶部统计区域的UI
  - 使信息展示更清晰、更美观
- **Acceptance Criteria Addressed**: [AC-3]
- **Test Requirements**:
  - `human-judgement` TR-4.1: 顶部UI设计美观
  - `human-judgement` TR-4.2: 信息展示清晰易懂

## [x] Task 5: 完善兑换商城默认商品数据
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 确认 storage.js 中的默认商品数据完整
  - 确保首次进入兑换页面时正确加载默认数据
  - 添加商品描述（设计意图、购买力换算）字段
- **Acceptance Criteria Addressed**: [AC-4]
- **Test Requirements**:
  - `programmatic` TR-5.1: 默认商品数据包含所有分类
  - `programmatic` TR-5.2: 每个商品有设计意图说明
  - `programmatic` TR-5.3: 首次进入时正确加载默认数据

## [x] Task 6: 增强兑换编辑页面功能
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 更新 exchange-edit.wxml 添加商品分类选择
  - 添加库存限制配置（周/月限购次数）
  - 添加解锁条件配置（满勤、连续满勤等）
  - 添加设计意图说明输入框
  - 更新 exchange-edit.js 处理新字段
- **Acceptance Criteria Addressed**: [AC-6]
- **Test Requirements**:
  - `programmatic` TR-6.1: 可以选择商品分类
  - `programmatic` TR-6.2: 可以配置库存限制
  - `programmatic` TR-6.3: 可以配置解锁条件
  - `programmatic` TR-6.4: 可以输入设计意图说明

## [x] Task 7: 在兑换页面添加新增商品按钮
- **Priority**: P0
- **Depends On**: Task 6
- **Description**: 
  - 在兑换页面添加新增商品按钮
  - 点击跳转到 exchange-edit 页面
- **Acceptance Criteria Addressed**: [AC-6]
- **Test Requirements**:
  - `programmatic` TR-7.1: 兑换页面有新增商品按钮
  - `programmatic` TR-7.2: 点击按钮跳转到编辑页面

## [x] Task 8: 实现满勤奖励功能
- **Priority**: P1
- **Depends On**: None
- **Description**: 
  - 定义满勤规则（一周内所有习惯都打卡）
  - 实现满勤检测逻辑
  - 实现满勤奖励发放（积分奖励）
  - 在 growth 或其他页面显示满勤状态和奖励
- **Acceptance Criteria Addressed**: [AC-7]
- **Test Requirements**:
  - `programmatic` TR-8.1: 正确检测周满勤
  - `programmatic` TR-8.2: 满勤时自动发放奖励
  - `programmatic` TR-8.3: 可以查看满勤记录和奖励

## [x] Task 9: 整体UI/UX美化和统一
- **Priority**: P1
- **Depends On**: Task 1, Task 3, Task 4
- **Description**: 
  - 统一各个页面的卡片、按钮样式
  - 优化颜色搭配和间距
  - 提升整体视觉体验
- **Acceptance Criteria Addressed**: [AC-8]
- **Test Requirements**:
  - `human-judgement` TR-9.1: 各页面样式统一
  - `human-judgement` TR-9.2: 整体视觉效果美观
