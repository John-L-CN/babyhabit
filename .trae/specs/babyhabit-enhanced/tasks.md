# 宝贝习惯养成增强版 - 实现计划

## [ ] Task 1: 后端数据结构改造 - 支持多孩子模式
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 改造后端数据结构，将数据从用户级别改为孩子级别
  - 新增 children 表存储孩子信息
  - 修改所有数据存储路径，增加 childId 前缀
  - 支持一个用户管理多个孩子
- **Acceptance Criteria Addressed**: AC-6
- **Test Requirements**:
  - `programmatic` TR-1.1: 可以创建/编辑/删除孩子信息
  - `programmatic` TR-1.2: 每个孩子的数据独立隔离存储
  - `programmatic` TR-1.3: 可以切换当前选中的孩子
- **Notes**: 保持向后兼容，现有用户数据自动迁移

## [ ] Task 2: 后端 API 扩展 - 心愿单功能
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 新增 wishlist 相关 API（增删改查）
  - 心愿单数据结构包含：商品信息、目标积分、创建时间
  - 实现心愿单进度计算接口
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3
- **Test Requirements**:
  - `programmatic` TR-2.1: 可以添加商品到心愿单
  - `programmatic` TR-2.2: 可以移除心愿单商品
  - `programmatic` TR-2.3: 正确返回心愿单进度（当前积分/目标积分）
- **Notes**: 心愿单支持设置为当前主要目标

## [ ] Task 3: 后端 API 扩展 - 目标预设功能
- **Priority**: P0
- **Depends On**: Task 2
- **Description**: 
  - 新增目标设置 API
  - 实现目标影响计算：计算消费后距离目标增加的天数
  - 在兑换接口中集成目标检查逻辑
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `programmatic` TR-3.1: 可以设置/修改当前目标
  - `programmatic` TR-3.2: 正确计算消费对目标进度的影响
  - `programmatic` TR-3.3: 兑换时返回目标影响信息
- **Notes**: 基于平均每日收入估算天数

## [ ] Task 4: 后端 API 扩展 - 标准化任务和商城配置
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 实现任务初始化接口，预置标准化任务列表
  - 实现商城初始化接口，预置标准化商品列表
  - 商品数据结构增加：分类、限购次数、解锁条件等字段
- **Acceptance Criteria Addressed**: AC-7, AC-8
- **Test Requirements**:
  - `programmatic` TR-4.1: 初始化后正确显示4项基础任务
  - `programmatic` TR-4.2: 初始化后正确显示商城所有商品分类
  - `programmatic` TR-4.3: 商品数据包含限购和解锁条件
- **Notes**: 允许用户自定义任务和商品

## [ ] Task 5: 后端业务逻辑 - 全勤奖励和解锁机制
- **Priority**: P0
- **Depends On**: Task 4
- **Description**: 
  - 实现全勤检查逻辑：检查本周4项任务是否连续7天完成
  - 实现全勤奖励自动发放
  - 实现商品解锁状态检查接口
  - 实现购买限制检查接口
- **Acceptance Criteria Addressed**: AC-9, AC-10, AC-11
- **Test Requirements**:
  - `programmatic` TR-5.1: 正确识别全勤状态
  - `programmatic` TR-5.2: 全勤时自动发放60分奖励
  - `programmatic` TR-5.3: 非全勤时限制商品置灰
  - `programmatic` TR-5.4: 超出限购次数时阻止购买
- **Notes**: 每周一凌晨检查上周全勤

## [ ] Task 6: 后端 API 扩展 - 账单统计
- **Priority**: P1
- **Depends On**: Task 1
- **Description**: 
  - 实现积分流水分类统计接口
  - 按消费类型分类：娱乐消费、实物消费、结余
  - 支持按时间范围统计
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `programmatic` TR-6.1: 正确统计各分类积分
  - `programmatic` TR-6.2: 支持按周/月时间范围查询
  - `programmatic` TR-6.3: 返回数据格式适合饼状图展示
- **Notes**: 分类规则可配置

## [ ] Task 7: 前端页面 - 多孩子管理
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 新增孩子管理页面
  - 实现孩子添加/编辑/删除功能
  - 实现孩子切换功能
  - 顶部显示当前选中的孩子
- **Acceptance Criteria Addressed**: AC-6
- **Test Requirements**:
  - `human-judgement` TR-7.1: 孩子管理页面UI友好
  - `programmatic` TR-7.2: 切换孩子时数据正确更新
  - `human-judgement` TR-7.3: 当前孩子信息清晰可见
- **Notes**: 支持孩子头像和昵称

## [ ] Task 8: 前端页面 - 心愿单功能
- **Priority**: P0
- **Depends On**: Task 2, Task 7
- **Description**: 
  - 新增心愿单页面
  - 在商城页面增加"加入心愿单"按钮
  - 实现可视化进度条组件
  - 消费时弹出提醒对话框
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3
- **Test Requirements**:
  - `human-judgement` TR-8.1: 进度条视觉效果清晰
  - `programmatic` TR-8.2: 提醒对话框正确显示
  - `programmatic` TR-8.3: 心愿单数据与后端同步
- **Notes**: 进度条色彩鲜艳，适合儿童

## [ ] Task 9: 前端页面 - 目标预设功能
- **Priority**: P0
- **Depends On**: Task 3, Task 8
- **Description**: 
  - 新增目标设置页面
  - 在兑换流程中集成目标提醒
  - 显示目标进度和预计完成天数
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `programmatic` TR-9.1: 目标设置正确保存
  - `human-judgement` TR-9.2