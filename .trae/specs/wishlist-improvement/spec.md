# 心愿单功能优化 - Product Requirement Document

## Overview
- **Summary**: 优化宝贝习惯养成小程序的心愿单功能，修复进度条显示问题，调整心愿单入口位置，并添加积分消费时的进度条影响提示
- **Purpose**: 解决现有心愿单功能的问题，提高用户体验，让孩子更直观地看到攒积分兑换大玩具的进度
- **Target Users**: 使用宝贝习惯养成小程序的孩子和家长

## Goals
- 修复心愿单进度条无法正确显示的问题
- 将心愿单功能从深巷中解放出来，放在更显眼的位置
- 在用户消费积分时，提供清晰的进度条影响提示
- 确保进度条计算逻辑正确且直观

## Non-Goals (Out of Scope)
- 不修改小程序的整体架构
- 不添加新的后端API接口
- 不修改其他功能模块（如习惯打卡、成长记录等）

## Background & Context
现有问题：
1. 心愿单进度条无法正常显示，经分析是 `business.js` 中 `getGoalProgress` 函数使用了错误的字段名
2. 心愿单入口较深，用户需要多次点击才能找到
3. 消费积分时的提示不够直观，没有明确告诉用户这会影响大玩具的进度

## Functional Requirements
- **FR-1**: 修复心愿单进度条显示问题，确保进度百分比和数值正确计算
- **FR-2**: 在首页显示当前心愿单目标及进度条
- **FR-3**: 在用户兑换消耗积分的商品时，显示明确的提示："如果看电视，你的大玩具进度条会倒退哦，确定要看吗？"
- **FR-4**: 进度条采用可视化展示，格式为 "当前积分/目标积分"（如 60/100）

## Non-Functional Requirements
- **NFR-1**: 进度条更新响应时间 < 100ms
- **NFR-2**: 提示信息清晰易懂，适合儿童理解
- **NFR-3**: 保持现有代码的可维护性

## Constraints
- **Technical**: 基于微信小程序框架，使用现有代码库
- **Business**: 不改变现有积分规则和兑换逻辑
- **Dependencies**: 依赖现有的 storage.js 和 business.js 工具函数

## Assumptions
- 用户已经设置了心愿单目标
- 用户有足够的积分余额进行消费
- 现有数据存储结构保持不变

## Acceptance Criteria

### AC-1: 进度条正确显示
- **Given**: 用户已设置心愿单目标，当前积分为 X，目标积分为 Y
- **When**: 用户查看心愿单或首页
- **Then**: 进度条正确显示 X/Y，百分比计算为 (X/Y)*100%，且不超过 100%
- **Verification**: `programmatic`
- **Notes**: 使用 targetPoints 字段而非 points 字段

### AC-2: 首页显示心愿单进度
- **Given**: 用户已设置心愿单目标
- **When**: 用户进入首页
- **Then**: 首页顶部显示当前心愿单目标及进度条，包含目标名称、进度数值和可视化进度条
- **Verification**: `human-judgment`

### AC-3: 消费积分提示
- **Given**: 用户已设置心愿单目标，且正在尝试兑换消耗积分的商品
- **When**: 用户点击兑换按钮
- **Then**: 弹出提示框显示："如果看电视，你的大玩具进度条会倒退哦，确定要看吗？"
- **Verification**: `programmatic`

### AC-4: 进度条格式
- **Given**: 用户已设置心愿单目标
- **When**: 进度条显示
- **Then**: 进度条格式为 "当前积分/目标积分"（如 60/100），并有可视化进度条
- **Verification**: `human-judgment`

## Open Questions
- 无已识别的开放问题
