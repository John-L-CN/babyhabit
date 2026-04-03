# 心愿单功能优化 - The Implementation Plan (Decomposed and Prioritized Task List)

## [x] Task 1: 修复 business.js 中的 getGoalProgress 函数
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 修复 `utils/business.js` 中 `getGoalProgress` 函数的字段引用错误
  - 将 `currentGoal.points` 改为 `currentGoal.targetPoints`
  - 确保返回的数据结构包含正确的字段供前端使用
- **Acceptance Criteria Addressed**: [AC-1, AC-4]
- **Test Requirements**:
  - `programmatic` TR-1.1: `getGoalProgress` 函数返回的 `targetPoints` 字段值正确
  - `programmatic` TR-1.2: `getGoalProgress` 函数返回的 `currentPoints` 字段值正确
  - `programmatic` TR-1.3: 进度百分比计算正确且不超过 100%
- **Notes**: 关键修复，直接影响进度条显示

## [x] Task 2: 修复 wishlist.wxml 中的进度条显示
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 修复 `pages/wishlist/wishlist.wxml` 中进度条的字段引用
  - 将 `goalProgress.progress` 改为 `goalProgress.percentage`
  - 确保进度条格式为 "当前积分/目标积分"
- **Acceptance Criteria Addressed**: [AC-1, AC-4]
- **Test Requirements**:
  - `human-judgement` TR-2.1: 心愿单页面进度条正确可视化显示
  - `human-judgement` TR-2.2: 进度数值显示格式为 "X/Y"
- **Notes**: 需要配合 Task 1 的修复

## [x] Task 3: 在首页添加心愿单进度展示
- **Priority**: P1
- **Depends On**: Task 1
- **Description**: 
  - 修改 `pages/home/home.js` 加载心愿单进度数据
  - 修改 `pages/home/home.wxml` 添加进度条展示区域
  - 添加相应的样式到 `pages/home/home.wxss`
- **Acceptance Criteria Addressed**: [AC-2, AC-4]
- **Test Requirements**:
  - `human-judgement` TR-3.1: 首页显示当前心愿单目标
  - `human-judgement` TR-3.2: 首页进度条格式正确且美观
  - `programmatic` TR-3.3: home.js 正确调用 getGoalProgress 函数
- **Notes**: 仅在有设置心愿单目标时显示

## [x] Task 4: 优化兑换时的提示信息
- **Priority**: P1
- **Depends On**: None
- **Description**: 
  - 修改 `pages/exchange/exchange.js` 中的兑换确认逻辑
  - 当用户有设置心愿单目标时，显示标准提示："如果看电视，你的大玩具进度条会倒退哦，确定要看吗？"
  - 确保提示在所有消耗积分的商品兑换时都显示
- **Acceptance Criteria Addressed**: [AC-3]
- **Test Requirements**:
  - `programmatic` TR-4.1: 有心愿单目标时显示指定提示文本
  - `programmatic` TR-4.2: 无心愿单目标时显示默认提示
- **Notes**: 提示信息需要简洁明了，适合儿童理解

## [x] Task 5: 添加心愿单快捷入口
- **Priority**: P2
- **Depends On**: None
- **Description**: 
  - 在合适的位置添加心愿单快捷入口
  - 考虑在首页或兑换页面添加跳转按钮
- **Acceptance Criteria Addressed**: [AC-2]
- **Test Requirements**:
  - `human-judgement` TR-5.1: 用户可以方便地找到并进入心愿单页面
- **Notes**: 根据实际界面布局确定最佳位置
