# 宝贝习惯养成增强版 - 实现计划

## [ ] Task 1: 数据存储改造 - 纯本地存储
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 改造数据存储方式，使用微信小程序本地存储 (wx.setStorage/wx.getStorage)
  - 封装本地存储工具类
  - 实现数据结构支持多孩子模式
  - 实现现有数据迁移逻辑
- **Acceptance Criteria Addressed**: AC-6, AC-13
- **Test Requirements**:
  - `programmatic` TR-1.1: 数据正确保存到本地
  - `programmatic` TR-1.2: 可以正确读取本地数据
  - `programmatic` TR-1.3: 现有数据正确迁移
- **Notes**: 使用 localStorage 或者 wx.setStorageSync

## [ ] Task 2: 多孩子模式 - 本地实现
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 实现孩子数据结构 (昵称、头像、创建时间等)
  - 实现孩子增删改查功能
  - 实现当前孩子切换功能
  - 实现孩子数据隔离存储
- **Acceptance Criteria Addressed**: AC-6
- **Test Requirements**:
  - `programmatic` TR-2.1: 可以创建/编辑/删除孩子信息
  - `programmatic` TR-2.2: 每个孩子的数据独立隔离存储
  - `programmatic` TR-2.3: 可以切换当前选中的孩子
- **Notes**: 首次使用自动创建默认孩子

## [ ] Task 3: 心愿单功能 - 本地实现
- **Priority**: P0
- **Depends On**: Task 2
- **Description**: 
  - 实现心愿单数据结构
  - 实现心愿单增删改查功能
  - 实现心愿单进度计算
  - 在商城页面增加"加入心愿单"按钮
  - 实现消费时心愿单提醒
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3
- **Test Requirements**:
  - `programmatic` TR-3.1: 可以添加商品到心愿单
  - `programmatic` TR-3.2: 可以移除心愿单商品
  - `programmatic` TR-3.3: 正确返回心愿单进度（当前积分/目标积分）
- **Notes**: 心愿单支持设置为当前主要目标

## [ ] Task 4: 目标预设功能 - 本地实现
- **Priority**: P0
- **Depends On**: Task 3
- **Description**: 
  - 实现目标数据结构
  - 实现目标设置/修改功能
  - 实现目标影响计算：计算消费后距离目标增加的天数
  - 在兑换流程中集成目标提醒
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `programmatic` TR-4.1: 可以设置/修改当前目标
  - `programmatic` TR-4.2: 正确计算消费对目标进度的影响
  - `programmatic` TR-4.3: 兑换时显示目标影响信息
- **Notes**: 基于平均每日收入估算天数

## [ ] Task 5: 标准化任务和商城 - 本地配置
- **Priority**: P0
- **Depends On**: Task 2
- **Description**: 
  - 创建标准化任务配置数据
  - 创建标准化商城商品配置数据
  - 实现任务初始化逻辑
  - 实现商城初始化逻辑
  - 商品数据结构增加：分类、限购次数、解锁条件等字段
- **Acceptance Criteria Addressed**: AC-7, AC-8
- **Test Requirements**:
  - `programmatic` TR-5.1: 初始化后正确显示4项基础任务
  - `programmatic` TR-5.2: 初始化后正确显示商城所有商品分类
  - `programmatic` TR-5.3: 商品数据包含限购和解锁条件
- **Notes**: 允许用户自定义任务和商品

## [ ] Task 6: 全勤奖励和解锁机制 - 本地实现
- **Priority**: P0
- **Depends On**: Task 5
- **Description**: 
  - 实现全勤检查逻辑：检查本周4项任务是否连续7天完成
  - 实现全勤奖励自动发放
  - 实现上周全勤状态记录
  - 实现商品解锁状态检查（基于上周全勤）
  - 实现购买限制检查
- **Acceptance Criteria Addressed**: AC-9, AC-10, AC-11
- **Test Requirements**:
  - `programmatic` TR-6.1: 正确识别全勤状态
  - `programmatic` TR-6.2: 全勤时自动发放60分奖励
  - `programmatic` TR-6.3: 上周非全勤时限制商品置灰
  - `programmatic` TR-6.4: 超出限购次数时阻止购买
- **Notes**: 每周一检查上周全勤，商品解锁基于上周全勤状态

## [ ] Task 7: 账单统计和饼状图 - 本地实现
- **Priority**: P1
- **Depends On**: Task 2
- **Description**: 
  - 实现积分流水分类统计逻辑
  - 按消费类型分类：娱乐消费、实物消费、结余
  - 支持按时间范围统计
  - 集成图表库（如 ECharts for 微信小程序）
  - 实现饼状图组件
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `programmatic` TR-7.1: 正确统计各分类积分
  - `programmatic` TR-7.2: 支持按周/月时间范围查询
  - `human-judgement` TR-7.3: 饼状图展示清晰美观
- **Notes**: 使用简单易懂的图例

## [ ] Task 8: 前端页面 - 多孩子管理
- **Priority**: P0
- **Depends On**: Task 2
- **Description**: 
  - 新增孩子管理页面
  - 实现孩子添加/编辑/删除功能
  - 实现孩子切换功能
  - 顶部显示当前选中的孩子
- **Acceptance Criteria Addressed**: AC-6
- **Test Requirements**:
  - `human-judgement` TR-8.1: 孩子管理页面UI友好
  - `programmatic` TR-8.2: 切换孩子时数据正确更新
  - `human-judgement` TR-8.3: 当前孩子信息清晰可见
- **Notes**: 支持孩子头像和昵称

## [ ] Task 9: 前端页面 - 心愿单功能
- **Priority**: P0
- **Depends On**: Task 3, Task 8
- **Description**: 
  - 新增心愿单页面
  - 在商城页面增加"加入心愿单"按钮
  - 实现可视化进度条组件
  - 消费时弹出提醒对话框
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3
- **Test Requirements**:
  - `human-judgement` TR-9.1: 进度条视觉效果清晰
  - `programmatic` TR-9.2: 提醒对话框正确显示
  - `programmatic` TR-9.3: 心愿单数据与本地存储同步
- **Notes**: 进度条色彩鲜艳，适合儿童

## [ ] Task 10: 前端页面 - 目标预设功能
- **Priority**: P0
- **Depends On**: Task 4, Task 9
- **Description**: 
  - 新增目标设置页面
  - 在兑换流程中集成目标提醒
  - 显示目标进度和预计完成天数
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `programmatic` TR-10.1: 目标设置正确保存
  - `human-judgement` TR-10.2: 消费时提醒文案友好
  - `programmatic` TR-10.3: 预计天数计算合理
- **Notes**: 基于历史平均收入估算

## [ ] Task 11: 前端页面 - 账单饼状图
- **Priority**: P1
- **Depends On**: Task 7, Task 8
- **Description**: 
  - 改造积分页面，增加饼状图展示
  - 集成图表库
  - 实现分类统计展示
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `human-judgement` TR-11.1: 饼状图色彩鲜明易读
  - `human-judgement` TR-11.2: 分类标注清晰
  - `programmatic` TR-11.3: 数据与本地统计一致
- **Notes**: 使用简单易懂的图例

## [ ] Task 12: 前端页面 - 标准化商城和任务
- **Priority**: P0
- **Depends On**: Task 5, Task 6, Task 8
- **Description**: 
  - 改造习惯页面，显示标准化任务
  - 改造商城页面，显示标准化商品
  - 实现商品解锁状态UI（置灰/提示）
  - 实现超买拦截UI（已售罄）
- **Acceptance Criteria Addressed**: AC-7, AC-8, AC-10, AC-11
- **Test Requirements**:
  - `human-judgement` TR-12.1: 任务列表清晰有序
  - `human-judgement` TR-12.2: 商城商品分类展示
  - `human-judgement` TR-12.3: 锁定商品状态明显
  - `human-judgement` TR-12.4: 售罄商品提示清晰
- **Notes**: 任务按难度/权重分组显示

## [ ] Task 13: 数据初始化和迁移
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 实现现有用户数据迁移逻辑
  - 实现新用户初始化流程（自动创建默认孩子）
  - 实现任务和商城数据自动初始化
  - 实现积分永不清零逻辑
- **Acceptance Criteria Addressed**: AC-6, AC-7, AC-8, AC-12
- **Test Requirements**:
  - `programmatic` TR-13.1: 老用户数据迁移不丢失
  - `programmatic` TR-13.2: 新用户自动创建默认孩子
  - `programmatic` TR-13.3: 任务和商城数据自动初始化
  - `programmatic` TR-13.4: 积分正确累计不清零
- **Notes**: 首次使用时初始化

## [ ] Task 14: 集成测试和优化
- **Priority**: P1
- **Depends On**: Task 1-13
- **Description**: 
  - 端到端测试所有功能
  - 性能优化
  - UI/UX 细节优化
  - Bug 修复
  - 验证纯本地运行
- **Acceptance Criteria Addressed**: AC-1 到 AC-13
- **Test Requirements**:
  - `programmatic` TR-14.1: 所有功能正常运行
  - `human-judgement` TR-14.2: 整体流程流畅无卡顿
  - `human-judgement` TR-14.3: UI美观适合儿童使用
  - `programmatic` TR-14.4: 无需网络连接正常使用
- **Notes**: 邀请真实用户测试
