# 小程序 Bug 修复 Spec

## Why
用户报告了 4 个影响用户体验的 bug，需要修复以提升小程序的稳定性和可用性。

## What Changes
- 修复引导页每次启动都显示的问题（应只在首次启动显示）
- 调整引导页"跳过"按钮位置，避免与微信小程序浮窗重叠
- 成长界面日历增加今日日期圆圈标记
- 打卡后成长界面日历立即刷新显示打卡状态

## Impact
- Affected specs: user-guide-onboarding
- Affected code:
  - `app.js` - 引导状态检查逻辑
  - `pages/guide/guide.wxss` - 跳过按钮位置
  - `pages/growth/growth.js` - 日历今日标记和刷新逻辑
  - `pages/growth/growth.wxml` - 日历今日样式类
  - `pages/growth/growth.wxss` - 今日日期圆圈样式

## ADDED Requirements

### Requirement: 引导页只在首次启动显示
系统 SHALL 只在用户首次启动小程序时显示引导页面，后续启动不再显示。

#### Scenario: 首次启动显示引导
- **WHEN** 用户首次打开小程序
- **THEN** 显示引导页面

#### Scenario: 非首次启动不显示引导
- **WHEN** 用户已完成引导后再次打开小程序
- **THEN** 直接进入首页，不显示引导页面

### Requirement: 引导页跳过按钮位置合理
系统 SHALL 将引导页"跳过"按钮放置在不与微信小程序浮窗重叠的位置。

#### Scenario: 跳过按钮位置
- **WHEN** 用户查看引导页面
- **THEN** "跳过"按钮位于页面安全区域，不与微信小程序浮窗重叠

### Requirement: 成长界面今日日期标记
系统 SHALL 在成长界面日历中用圆圈标记今日日期，让用户清晰知道今天是哪天。

#### Scenario: 今日日期标记显示
- **WHEN** 用户查看成长界面日历
- **THEN** 今日日期显示圆圈标记，与其他日期区分

### Requirement: 打卡后日历立即刷新
系统 SHALL 在用户打卡后立即刷新成长界面日历，显示最新的打卡状态。

#### Scenario: 打卡后日历刷新
- **WHEN** 用户完成打卡后切换到成长界面
- **THEN** 日历立即显示今日已打卡状态，无需重新进入小程序

## MODIFIED Requirements
无

## REMOVED Requirements
无

## Technical Analysis

### Bug 1: 引导页每次启动都显示
**问题分析**：
- `app.js` 中 `checkFirstLaunch()` 在 `initializeApp()` 之后调用
- `initializeApp()` 使用 `setTimeout` 延迟 100ms 执行
- 可能存在时序问题，导致 `isGuideCompleted()` 检查时存储尚未初始化

**修复方案**：
- 确保 `checkFirstLaunch()` 在 `initializeApp()` 完成后执行
- 或者在引导页完成时确保存储已正确保存

### Bug 2: 跳过按钮位置
**问题分析**：
- 当前 `.guide-skip` 位置为 `top: 80rpx`
- 微信小程序浮窗通常位于右上角

**修复方案**：
- 将跳过按钮位置下移，避开浮窗区域

### Bug 3: 今日日期无标记
**问题分析**：
- `growth.js` 的 `updateCalendar()` 函数没有标记今日日期
- `growth.wxss` 已有 `.day.today` 样式但未被使用

**修复方案**：
- 在 `updateCalendar()` 中添加 `isToday` 属性判断
- 在 `growth.wxml` 中添加 `today` 样式类

### Bug 4: 打卡后日历不刷新
**问题分析**：
- `growth.js` 的 `onShow()` 只调用了 `loadStats()`
- 没有调用 `updateCalendar()` 刷新日历数据

**修复方案**：
- 在 `onShow()` 中同时调用 `updateCalendar()`
