# 宝贝习惯小程序 - 宝贝切换与心愿单修复 - 实施计划

## [ ] Task 1: 审查并确保所有页面都有完整的宝贝选择器功能
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 检查home、habit、exchange、growth、mine五个页面的宝贝选择器实现
  - 确保所有页面的showChildSelector()方法正确实现
  - 确保mine.js页面也添加宝贝选择器功能
- **Acceptance Criteria Addressed**: [AC-1, AC-2, AC-3, AC-4, AC-5]
- **Test Requirements**:
  - `programmatic` TR-1.1: 所有页面都有showChildSelector()方法
  - `programmatic` TR-1.2: mine.js页面包含宝贝选择器逻辑
  - `human-judgement` TR-1.3: 所有页面顶部都显示宝贝选择器UI
- **Notes**: 参考home.js和habit.js的实现

## [ ] Task 2: 确保宝贝切换后正确重新加载页面数据
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 确保所有页面在切换宝贝后调用完整的数据重新加载
  - 确保app.refreshTotalPoints()被正确调用
  - 确保所有数据（积分、习惯、兑换、心愿等）都为新宝贝重新加载
- **Acceptance Criteria Addressed**: [AC-1, AC-2, AC-3, AC-4, AC-5, AC-7]
- **Test Requirements**:
  - `programmatic` TR-2.1: 宝贝切换后调用loadData()/loadStats()
  - `programmatic` TR-2.2: 宝贝切换后调用app.refreshTotalPoints()
  - `programmatic` TR-2.3: 切换后使用getCurrentChildContext()获取新宝贝数据
- **Notes**: 重点检查habit、exchange、growth页面的数据重新加载

## [ ] Task 3: 修复心愿单页面的进度显示
- **Priority**: P1
- **Depends On**: None
- **Description**: 
  - 修改wishlist.js的loadData()方法，为每个心愿项目计算进度
  - 修改wishlist.wxml，添加进度条显示（参考home.wxml样式）
  - 确保每个心愿显示当前积分/目标积分和百分比
- **Acceptance Criteria Addressed**: [AC-6]
- **Test Requirements**:
  - `programmatic` TR-3.1: wishlist.js为每个心愿计算进度百分比
  - `human-judgement` TR-3.2: 心愿单列表显示进度条
  - `human-judgement` TR-3.3: 进度条样式与主页一致
- **Notes**: 进度条CSS可以复用home.wxss中的样式

## [ ] Task 4: 为mine页面添加宝贝选择器功能
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 在mine.js中添加showChildSelector()方法
  - 在mine.wxml中添加宝贝选择器UI（参考home.wxml）
  - 确保切换宝贝后正确重新加载数据
- **Acceptance Criteria Addressed**: [AC-5]
- **Test Requirements**:
  - `programmatic` TR-4.1: mine.js包含showChildSelector()方法
  - `programmatic` TR-4.2: 宝贝切换后调用loadData()
  - `human-judgement` TR-4.3: mine页面显示宝贝选择器UI
- **Notes**: 保持与其他页面一致的交互体验

## [ ] Task 5: 全面测试所有页面的宝贝切换功能
- **Priority**: P0
- **Depends On**: Task 2, Task 4
- **Description**: 
  - 在所有页面测试宝贝切换功能
  - 验证数据隔离，确保每个宝贝的积分、习惯等都是独立的
  - 验证切换后页面立即更新
- **Acceptance Criteria Addressed**: [AC-1, AC-2, AC-3, AC-4, AC-5, AC-7]
- **Test Requirements**:
  - `programmatic` TR-5.1: 所有页面切换宝贝后数据正确更新
  - `programmatic` TR-5.2: 宝贝A和宝贝B的数据完全独立
  - `human-judgement` TR-5.3: 切换后有明确的Toast提示
- **Notes**: 建议创建两个测试宝贝进行对比测试
