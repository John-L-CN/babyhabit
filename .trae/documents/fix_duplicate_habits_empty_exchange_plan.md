# 修复任务重复和兑换商城空的问题 - 实施计划

## 问题分析

1. **任务显示 7 个**（应该是 5 个）- 本地存储中有旧的重复数据
2. **兑换商城手机上是空的**（开发者工具正常）- 数据验证和初始化问题

## 任务列表

### [x] 任务 1：简化 normalizeHabits 函数，确保只显示 5 个默认任务
- **Priority**: P0
- **Depends On**: None
- **Description**: 重写 normalizeHabits 函数，采用更直接的方法确保只保留正确的 5 个默认任务
- **Success Criteria**: 只显示 5 个默认任务（自己刷牙、整理玩具、按时睡觉、学英语、今日不哭）
- **Test Requirements**:
  - `programmatic` TR-1.1: 函数返回的数组长度固定为 5（如果用户没有添加自定义任务）
  - `human-judgement` TR-1.2: 在微信开发者工具和手机上都显示正确的 5 个任务
- **Notes**: 已完成 - 重写了 normalizeHabits 函数，采用更简单的方法：只保留默认任务 + 用户自定义任务

### [x] 任务 2：确保兑换商城数据在 ensureChildDataInitialized 中正确初始化
- **Priority**: P0
- **Depends On**: None
- **Description**: 加强 ensureChildDataInitialized 函数中的 exchangeItems 初始化逻辑
- **Success Criteria**: 兑换商城在手机上也能正常显示商品
- **Test Requirements**:
  - `programmatic` TR-2.1: ensureChildDataInitialized 确保 exchangeItems 数据有效
  - `human-judgement` TR-2.2: 在手机上打开兑换商城能看到完整商品列表
- **Notes**: 已完成 - 加强了 exchangeItems 初始化逻辑，确保所有默认商品都存在

### [x] 任务 3：优化 exchange 页面的数据加载逻辑
- **Priority**: P1
- **Depends On**: 任务 2
- **Description**: 简化 exchange 页面的数据加载，确保默认数据正确设置
- **Success Criteria**: 商品列表在任何情况下都能正确显示
- **Test Requirements**:
  - `programmatic` TR-3.1: 页面加载时确保有有效数据
  - `human-judgement` TR-3.2: 即使本地存储为空也能显示商品
- **Notes**: 已完成 - 添加了双重检查机制，确保数据正确加载

## 修复总结

修改的文件：
1. `d:\AICode\babyhabit\utils\storage.js` - 重写了 normalizeHabits，加强了 ensureChildDataInitialized
2. `d:\AICode\babyhabit\pages\exchange\exchange.js` - 添加了双重检查机制

下一步：请在微信开发者工具中重新编译，清除缓存后上传到手机测试！

