const storage = require('./storage.js')

const formatTime = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()
  return `${[year, month, day].map(n => n < 10 ? '0' + n : n).join('/')} ${[hour, minute, second].map(n => n < 10 ? '0' + n : n).join(':')}`
}

const ensureChildDataInitialized = (childId) => {
  // 检查宝贝是否有基础数据，如果没有则初始化
  storage.ensureChildDataInitialized(childId)
}

const getCurrentChildContext = () => {
  const childId = storage.getCurrentChildId()
  if (!childId) {
    return null
  }
  // 确保当前宝贝的数据已初始化
  ensureChildDataInitialized(childId)
  return {
    childId,
    getData: (dataType, defaultValue) => storage.getChildData(childId, dataType, defaultValue),
    setData: (dataType, data) => storage.setChildData(childId, dataType, data)
  }
}

const getTotalPoints = () => {
  const ctx = getCurrentChildContext()
  if (!ctx) return 0
  
  const records = ctx.getData('pointsRecords', [])
  return records.reduce((sum, record) => {
    if (record.type === 'earn') {
      return sum + record.points
    } else if (record.type === 'spend') {
      return sum - record.points
    }
    return sum
  }, 0)
}

const addPointsRecord = (type, points, description, relatedId = null) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return null
  
  const records = ctx.getData('pointsRecords', [])
  const now = new Date()
  const record = {
    id: Date.now(),
    type: type,
    points: points,
    description: description,
    relatedId: relatedId,
    date: storage.formatDate(now),
    time: formatTime(now),
    createdAt: now.toISOString()
  }
  records.push(record)
  ctx.setData('pointsRecords', records)
  return record
}

const isTodayChecked = (habitId) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return false
  
  const records = ctx.getData('checkRecords', [])
  const today = storage.formatDate(new Date())
  return records.some(record => 
    record.habitId === habitId && 
    record.date === today
  )
}

const addCheckRecord = (habitId, points) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return null
  
  const records = ctx.getData('checkRecords', [])
  const today = storage.formatDate(new Date())
  const now = new Date()
  const record = {
    id: Date.now(),
    habitId: habitId,
    date: today,
    time: formatTime(now),
    points: points,
    createdAt: now.toISOString()
  }
  records.push(record)
  ctx.setData('checkRecords', records)
  
  addPointsRecord('earn', points, `完成习惯打卡`, habitId)
  
  checkAndAwardFullAttendance()
  
  return record
}

const removeCheckRecord = (habitId) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return null
  
  let records = ctx.getData('checkRecords', [])
  const today = storage.formatDate(new Date())
  const record = records.find(r => 
    r.habitId === habitId && 
    r.date === today
  )
  if (record) {
    records = records.filter(r => r.id !== record.id)
    ctx.setData('checkRecords', records)
    
    const pointsRecords = ctx.getData('pointsRecords', [])
    const relatedPointsRecord = pointsRecords.find(pr => pr.relatedId === habitId && pr.date === today && pr.type === 'earn')
    if (relatedPointsRecord) {
      const newPointsRecords = pointsRecords.filter(pr => pr.id !== relatedPointsRecord.id)
      ctx.setData('pointsRecords', newPointsRecords)
    }
  }
  return record
}

const getWeekCheckRecords = (weekStart, weekEnd) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return []
  
  const records = ctx.getData('checkRecords', [])
  return records.filter(r => r.date >= weekStart && r.date <= weekEnd)
}

const isFullAttendance = (weekStart, weekEnd) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return false
  
  const habits = ctx.getData('habits', [])

  const attendanceHabits = (() => {
    const explicit = habits.filter(h => h && h.isReward !== true && h.countForAttendance !== false)
    if (explicit.length > 0) {
      return explicit
    }

    // 兼容旧数据：默认仅这4个习惯计入全勤（“今日不哭”等加分项不计入）
    const defaultAttendanceIds = new Set([
      'habit_sleep_on_time',
      'habit_learn_english',
      'habit_brush_teeth',
      'habit_tidy_toys'
    ])
    return habits.filter(h => h && defaultAttendanceIds.has(h.id))
  })()

  if (attendanceHabits.length === 0) return false
  
  const weekRecords = getWeekCheckRecords(weekStart, weekEnd)

  const weeklyHabits = attendanceHabits.filter(h => h.frequency === 'weekly')
  for (const habit of weeklyHabits) {
    const hasRecord = weekRecords.some(r => r.habitId === habit.id)
    if (!hasRecord) return false
  }

  const dailyHabits = attendanceHabits.filter(h => !h.frequency || h.frequency === 'daily')
  if (dailyHabits.length === 0) return true
  
  const startDate = new Date(weekStart)
  const endDate = new Date(weekEnd)
  
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = storage.formatDate(d)
    for (const habit of dailyHabits) {
      const hasRecord = weekRecords.some(r => r.habitId === habit.id && r.date === dateStr)
      if (!hasRecord) {
        return false
      }
    }
  }
  
  return true
}

const checkAndAwardFullAttendance = () => {
  const ctx = getCurrentChildContext()
  if (!ctx) return
  
  const today = new Date()
  const weekRange = storage.getWeekRange(today)
  const lastWeekStart = new Date(weekRange.start)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)
  const lastWeekEnd = new Date(weekRange.end)
  lastWeekEnd.setDate(lastWeekEnd.getDate() - 7)
  
  const lastWeekStartStr = storage.formatDate(lastWeekStart)
  const lastWeekEndStr = storage.formatDate(lastWeekEnd)
  const lastWeekKey = `${lastWeekStart.getFullYear()}_${lastWeekStart.getMonth() + 1}_${lastWeekStart.getDate()}`
  
  const lastFullAttendanceWeek = ctx.getData('lastFullAttendanceWeek', null)
  
  if (lastFullAttendanceWeek !== weekRange.weekKey && isFullAttendance(weekRange.start, weekRange.end)) {
    addPointsRecord('earn', 70, '全勤大礼包', null)
    ctx.setData('lastFullAttendanceWeek', weekRange.weekKey)
  }
}

const isLastWeekFullAttendance = () => {
  const ctx = getCurrentChildContext()
  if (!ctx) return false
  
  const lastFullAttendanceWeek = ctx.getData('lastFullAttendanceWeek', null)
  if (!lastFullAttendanceWeek) return false
  
  const today = new Date()
  const weekRange = storage.getWeekRange(today)
  const lastWeekStart = new Date(weekRange.start)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)
  const lastWeekKey = `${lastWeekStart.getFullYear()}_${lastWeekStart.getMonth() + 1}_${lastWeekStart.getDate()}`
  
  return lastFullAttendanceWeek === lastWeekKey
}

const isThisWeekFullAttendance = () => {
  const ctx = getCurrentChildContext()
  if (!ctx) return false
  
  const today = new Date()
  const weekRange = storage.getWeekRange(today)
  
  return isFullAttendance(weekRange.start, weekRange.end)
}

const isConsecutiveTwoWeeksFullAttendance = () => {
  const ctx = getCurrentChildContext()
  if (!ctx) return false
  
  const today = new Date()
  const weekRange = storage.getWeekRange(today)
  
  const lastWeekStart = new Date(weekRange.start)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)
  const lastWeekEnd = new Date(weekRange.end)
  lastWeekEnd.setDate(lastWeekEnd.getDate() - 7)
  
  const lastWeekStartStr = storage.formatDate(lastWeekStart)
  const lastWeekEndStr = storage.formatDate(lastWeekEnd)
  
  return isFullAttendance(lastWeekStartStr, lastWeekEndStr) && isThisWeekFullAttendance()
}

const getPurchaseCount = (itemId, limitType) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return 0
  
  const now = new Date()
  let key, countMap
  
  if (limitType === 'weekly') {
    const weekRange = storage.getWeekRange(now)
    key = weekRange.weekKey
    countMap = ctx.getData('weeklyPurchaseCount', {})
  } else if (limitType === 'monthly') {
    key = storage.getMonthKey(now)
    countMap = ctx.getData('monthlyPurchaseCount', {})
  } else {
    return 0
  }
  
  const itemCount = countMap[key]?.[itemId] || 0
  return itemCount
}

const incrementPurchaseCount = (itemId, limitType) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return
  
  const now = new Date()
  let key, countMapName
  
  if (limitType === 'weekly') {
    const weekRange = storage.getWeekRange(now)
    key = weekRange.weekKey
    countMapName = 'weeklyPurchaseCount'
  } else if (limitType === 'monthly') {
    key = storage.getMonthKey(now)
    countMapName = 'monthlyPurchaseCount'
  } else {
    return
  }
  
  const countMap = ctx.getData(countMapName, {})
  if (!countMap[key]) {
    countMap[key] = {}
  }
  countMap[key][itemId] = (countMap[key][itemId] || 0) + 1
  ctx.setData(countMapName, countMap)
}

const canPurchaseItem = (item) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return { canPurchase: false, reason: '未选择孩子' }
  
  if (item.unlockRequirement) {
    if (item.unlockRequirement === 'full_attendance') {
      if (!isLastWeekFullAttendance()) {
        return { canPurchase: false, reason: '需要完成全勤成就才能解锁该商品哦！', locked: true }
      }
    } else if (item.unlockRequirement === 'this_week_full_attendance') {
      if (!isThisWeekFullAttendance()) {
        return { canPurchase: false, reason: '需满足"本周打卡全勤"才可兑换！', locked: true }
      }
    } else if (item.unlockRequirement === 'consecutive_two_weeks_full_attendance') {
      if (!isConsecutiveTwoWeeksFullAttendance()) {
        return { canPurchase: false, reason: '需满足"连续两周打卡全勤"才可兑换！', locked: true }
      }
    }
  }
  
  if (item.purchaseLimit) {
    const count = getPurchaseCount(item.id, item.purchaseLimit.type)
    if (count >= item.purchaseLimit.count) {
      return { canPurchase: false, reason: '已售罄，下周上新', soldOut: true }
    }
  }
  
  const totalPoints = getTotalPoints()
  if (totalPoints < item.points) {
    return { canPurchase: false, reason: '积分不足' }
  }
  
  return { canPurchase: true }
}

const purchaseItem = (item) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return null
  
  const check = canPurchaseItem(item)
  if (!check.canPurchase) {
    return null
  }
  
  const records = ctx.getData('exchangeRecords', [])
  const now = new Date()
  const record = {
    id: Date.now(),
    itemId: item.id,
    itemName: item.name,
    itemPoints: item.points,
    date: storage.formatDate(now),
    time: formatTime(now),
    status: 'pending',
    createdAt: now.toISOString()
  }
  records.push(record)
  ctx.setData('exchangeRecords', records)
  
  addPointsRecord('spend', item.points, `兑换${item.name}`, item.id)
  
  if (item.purchaseLimit) {
    incrementPurchaseCount(item.id, item.purchaseLimit.type)
  }
  
  return record
}

const getWishlist = () => {
  const ctx = getCurrentChildContext()
  if (!ctx) return []
  return ctx.getData('wishlist', [])
}

const addToWishlist = (item) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return null
  
  const wishlist = ctx.getData('wishlist', [])
  const existingIndex = wishlist.findIndex(w => w.itemId === item.id)
  
  if (existingIndex !== -1) {
    return wishlist[existingIndex]
  }
  
  const now = new Date()
  const wishlistItem = {
    id: Date.now(),
    itemId: item.id,
    itemName: item.name,
    itemIcon: item.icon,
    targetPoints: item.points,
    createdAt: now.toISOString()
  }
  wishlist.push(wishlistItem)
  ctx.setData('wishlist', wishlist)
  
  return wishlistItem
}

const removeFromWishlist = (wishlistItemId) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return
  
  let wishlist = ctx.getData('wishlist', [])
  wishlist = wishlist.filter(w => w.id !== wishlistItemId)
  ctx.setData('wishlist', wishlist)
  
  const currentGoal = ctx.getData('currentGoal', null)
  if (currentGoal && currentGoal.wishlistItemId === wishlistItemId) {
    ctx.setData('currentGoal', null)
  }
}

const getCurrentGoal = () => {
  const ctx = getCurrentChildContext()
  if (!ctx) return null
  return ctx.getData('currentGoal', null)
}

const setCurrentGoal = (wishlistItemId) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return
  
  const wishlist = ctx.getData('wishlist', [])
  const wishlistItem = wishlist.find(w => w.id === wishlistItemId)
  
  if (!wishlistItem) {
    ctx.setData('currentGoal', null)
    return
  }
  
  ctx.setData('currentGoal', {
    wishlistItemId: wishlistItem.id,
    itemId: wishlistItem.itemId,
    itemName: wishlistItem.itemName,
    itemIcon: wishlistItem.itemIcon,
    targetPoints: wishlistItem.targetPoints,
    setAt: new Date().toISOString()
  })
}

const setGoal = (goal) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return
  
  ctx.setData('currentGoal', {
    ...goal,
    setAt: new Date().toISOString()
  })
}

const clearGoal = () => {
  const ctx = getCurrentChildContext()
  if (!ctx) return
  
  ctx.setData('currentGoal', null)
}

const getGoalProgress = () => {
  const ctx = getCurrentChildContext()
  if (!ctx) return null
  
  const currentGoal = ctx.getData('currentGoal', null)
  if (!currentGoal) return null
  
  const totalPoints = getTotalPoints()
  const percentage = Math.min(100, Math.round((totalPoints / currentGoal.targetPoints) * 100))
  
  const habits = ctx.getData('habits', [])
  const dailyIncome = habits.reduce((sum, h) => sum + h.points, 0)
  
  const remainingPoints = currentGoal.targetPoints - totalPoints
  const estimatedDays = dailyIncome > 0 ? Math.ceil(remainingPoints / dailyIncome) : null
  
  return {
    currentPoints: totalPoints,
    targetPoints: currentGoal.targetPoints,
    percentage,
    estimatedDays: estimatedDays > 0 ? estimatedDays : null,
    itemName: currentGoal.itemName,
    itemIcon: currentGoal.itemIcon
  }
}

const calculateGoalImpact = (spendPoints) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return null
  
  const currentGoal = ctx.getData('currentGoal', null)
  if (!currentGoal) return null
  
  const totalPoints = getTotalPoints()
  const newPoints = totalPoints - spendPoints
  
  const habits = ctx.getData('habits', [])
  const dailyIncome = habits.reduce((sum, h) => sum + h.points, 0)
  
  const remainingPoints = currentGoal.targetPoints - newPoints
  const daysNeeded = dailyIncome > 0 ? Math.ceil(remainingPoints / dailyIncome) : 0
  
  return {
    daysNeeded: Math.max(0, daysNeeded),
    currentPoints: totalPoints,
    newPoints: newPoints,
    targetPoints: currentGoal.targetPoints
  }
}

const getPointsStatistics = (timeRange = 'week') => {
  const ctx = getCurrentChildContext()
  if (!ctx) return null
  
  const records = ctx.getData('pointsRecords', [])
  const now = new Date()
  let startDate
  
  if (timeRange === 'week') {
    const weekRange = storage.getWeekRange(now)
    startDate = weekRange.start
  } else if (timeRange === 'month') {
    startDate = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-01`
  }
  
  const filteredRecords = records.filter(r => r.date >= startDate)
  
  let entertainment = 0
  let toys = 0
  let saved = 0
  
  const exchangeRecords = ctx.getData('exchangeRecords', [])
  const items = ctx.getData('exchangeItems', [])
  
  filteredRecords.forEach(record => {
    if (record.type === 'spend' && record.relatedId) {
      const exchangeRecord = exchangeRecords.find(er => er.itemId === record.relatedId)
      if (exchangeRecord) {
        const item = items.find(i => i.id === exchangeRecord.itemId)
        if (item) {
          if (item.category === 'daily_entertainment' || item.category === 'luxury') {
            entertainment += record.points
          } else if (item.category === 'toy' || item.category === 'weekend_activity') {
            toys += record.points
          }
        }
      }
    }
  })
  
  const totalEarned = filteredRecords.filter(r => r.type === 'earn').reduce((sum, r) => sum + r.points, 0)
  const totalSpent = entertainment + toys
  saved = Math.max(0, totalEarned - totalSpent)
  
  return {
    entertainment,
    toys,
    saved,
    total: entertainment + toys + saved
  }
}

const getHabitStreak = (habitId) => {
  const ctx = getCurrentChildContext()
  if (!ctx) return 0
  
  const records = ctx.getData('checkRecords', [])
  const habitRecords = records.filter(r => r.habitId === habitId)
  
  let streak = 0
  let currentDate = new Date()
  
  while (true) {
    const dateStr = storage.formatDate(currentDate)
    const hasRecord = habitRecords.some(r => r.date === dateStr)
    
    if (hasRecord) {
      streak++
      currentDate.setDate(currentDate.getDate() - 1)
    } else {
      break
    }
  }
  
  return streak
}

module.exports = {
  getCurrentChildContext,
  getTotalPoints,
  addPointsRecord,
  isTodayChecked,
  addCheckRecord,
  removeCheckRecord,
  isFullAttendance,
  checkAndAwardFullAttendance,
  isLastWeekFullAttendance,
  isThisWeekFullAttendance,
  isConsecutiveTwoWeeksFullAttendance,
  getPurchaseCount,
  incrementPurchaseCount,
  canPurchaseItem,
  purchaseItem,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  getCurrentGoal,
  setCurrentGoal,
  setGoal,
  clearGoal,
  getGoalProgress,
  calculateGoalImpact,
  getPointsStatistics,
  getHabitStreak
}
