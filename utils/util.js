const sync = require('./sync.js');

const formatTime = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()

  return `${[year, month, day].map(formatNumber).join('/')} ${[hour, minute, second].map(formatNumber).join(':')}`
}

const formatNumber = n => {
  n = n.toString()
  return n[1] ? n : `0${n}`
}

const formatDate = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}-${formatNumber(month)}-${formatNumber(day)}`
}

const showToast = (title, icon = 'none') => {
  wx.showToast({
    title,
    icon,
    duration: 2000
  })
}

const showLoading = (title = '加载中...') => {
  wx.showLoading({
    title,
    mask: true
  })
}

const hideLoading = () => {
  wx.hideLoading()
}

const getCheckRecordsFromStorage = () => {
  try {
    const records = wx.getStorageSync('checkRecords')
    if (records) {
      return records
    }
  } catch (e) {
    console.error('读取打卡记录失败', e)
  }
  return []
}

const saveCheckRecordsToStorage = (records) => {
  try {
    wx.setStorageSync('checkRecords', records)
    if (sync.isOnline()) {
      sync.syncCheckRecords()
    }
  } catch (e) {
    console.error('保存打卡记录失败', e)
  }
}

const isTodayChecked = (habitId) => {
  const records = getCheckRecordsFromStorage()
  const today = formatDate(new Date())
  return records.some(record => 
    record.habitId === habitId && 
    record.date === today
  )
}

const addCheckRecord = (habitId, points) => {
  const records = getCheckRecordsFromStorage()
  const today = formatDate(new Date())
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
  saveCheckRecordsToStorage(records)
  return record
}

const removeCheckRecord = (habitId) => {
  let records = getCheckRecordsFromStorage()
  const today = formatDate(new Date())
  const record = records.find(r => 
    r.habitId === habitId && 
    r.date === today
  )
  if (record) {
    records = records.filter(r => r.id !== record.id)
    saveCheckRecordsToStorage(records)
  }
  return record
}

const getTodayCheckRecords = () => {
  const records = getCheckRecordsFromStorage()
  const today = formatDate(new Date())
  return records.filter(record => record.date === today)
}

const getHabitStreak = (habitId) => {
  const records = getCheckRecordsFromStorage()
    .filter(r => r.habitId === habitId)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
  
  if (records.length === 0) return 0
  
  let streak = 0
  let currentDate = new Date()
  currentDate.setHours(0, 0, 0, 0)
  
  for (let i = 0; i < records.length; i++) {
    const recordDate = new Date(records[i].date)
    recordDate.setHours(0, 0, 0, 0)
    
    const diffDays = Math.floor((currentDate - recordDate) / (1000 * 60 * 60 * 24))
    
    if (diffDays === streak) {
      streak++
    } else if (diffDays > streak) {
      break
    }
  }
  
  return streak
}

const getTotalCheckCount = () => {
  const records = getCheckRecordsFromStorage()
  return records.length
}

const getTodayCheckCount = () => {
  const records = getTodayCheckRecords()
  return records.length
}

const getCurrentStreak = () => {
  const records = getCheckRecordsFromStorage()
  if (records.length === 0) return 0
  
  const dates = [...new Set(records.map(r => r.date))].sort((a, b) => new Date(b) - new Date(a))
  
  let streak = 0
  let currentDate = new Date()
  currentDate.setHours(0, 0, 0, 0)
  
  for (let i = 0; i < dates.length; i++) {
    const recordDate = new Date(dates[i])
    recordDate.setHours(0, 0, 0, 0)
    
    const diffDays = Math.floor((currentDate - recordDate) / (1000 * 60 * 60 * 24))
    
    if (diffDays === streak) {
      streak++
    } else if (diffDays > streak) {
      break
    }
  }
  
  return streak
}

const getCheckDates = () => {
  const records = getCheckRecordsFromStorage()
  return [...new Set(records.map(r => r.date))]
}

const getCalendarData = (year, month) => {
  const checkDates = getCheckDates()
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const daysInMonth = lastDay.getDate()
  const startWeekDay = firstDay.getDay()
  
  const today = new Date()
  const todayStr = formatDate(today)
  
  const calendar = []
  
  for (let i = 0; i < startWeekDay; i++) {
    calendar.push({ day: '', isToday: false, isChecked: false, isEmpty: true })
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${formatNumber(month)}-${formatNumber(day)}`
    const isToday = dateStr === todayStr
    const isChecked = checkDates.includes(dateStr)
    calendar.push({ day, isToday, isChecked, isEmpty: false, date: dateStr })
  }
  
  return calendar
}

const getPointsRecordsFromStorage = () => {
  try {
    const records = wx.getStorageSync('pointsRecords')
    if (records) {
      return records
    }
  } catch (e) {
    console.error('读取积分记录失败', e)
  }
  return []
}

const savePointsRecordsToStorage = (records) => {
  try {
    wx.setStorageSync('pointsRecords', records)
    if (sync.isOnline()) {
      sync.syncPointsRecords()
    }
  } catch (e) {
    console.error('保存积分记录失败', e)
  }
}

const addPointsRecord = (type, points, description, relatedId = null) => {
  const records = getPointsRecordsFromStorage()
  const now = new Date()
  const record = {
    id: Date.now(),
    type: type,
    points: points,
    description: description,
    relatedId: relatedId,
    date: formatDate(now),
    time: formatTime(now),
    createdAt: now.toISOString()
  }
  records.push(record)
  savePointsRecordsToStorage(records)
  return record
}

const getTotalPoints = () => {
  const records = getPointsRecordsFromStorage()
  return records.reduce((sum, record) => {
    if (record.type === 'earn') {
      return sum + record.points
    } else if (record.type === 'spend') {
      return sum - record.points
    }
    return sum
  }, 0)
}

const getPointsRecordsSorted = () => {
  const records = getPointsRecordsFromStorage()
  return records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

const migrateCheckRecordsToPoints = () => {
  const checkRecords = getCheckRecordsFromStorage()
  const pointsRecords = getPointsRecordsFromStorage()
  
  if (pointsRecords.length === 0 && checkRecords.length > 0) {
    checkRecords.forEach(record => {
      addPointsRecord('earn', record.points, `完成习惯打卡`, record.habitId)
    })
  }
}

const getExchangeItemsFromStorage = () => {
  try {
    const items = wx.getStorageSync('exchangeItems')
    if (items) {
      return items
    }
  } catch (e) {
    console.error('读取兑换物品失败', e)
  }
  return []
}

const saveExchangeItemsToStorage = (items) => {
  try {
    wx.setStorageSync('exchangeItems', items)
    if (sync.isOnline()) {
      sync.syncExchangeItems()
    }
  } catch (e) {
    console.error('保存兑换物品失败', e)
  }
}

const addExchangeItem = (name, icon, points) => {
  const items = getExchangeItemsFromStorage()
  const now = new Date()
  const item = {
    id: Date.now(),
    name: name,
    icon: icon,
    points: points,
    createdAt: now.toISOString()
  }
  items.push(item)
  saveExchangeItemsToStorage(items)
  return item
}

const updateExchangeItem = (id, name, icon, points) => {
  const items = getExchangeItemsFromStorage()
  const index = items.findIndex(item => item.id === id)
  if (index !== -1) {
    items[index] = {
      ...items[index],
      name: name,
      icon: icon,
      points: points,
      updatedAt: new Date().toISOString()
    }
    saveExchangeItemsToStorage(items)
    return items[index]
  }
  return null
}

const deleteExchangeItem = (id) => {
  let items = getExchangeItemsFromStorage()
  items = items.filter(item => item.id !== id)
  saveExchangeItemsToStorage(items)
}

const getExchangeRecordsFromStorage = () => {
  try {
    const records = wx.getStorageSync('exchangeRecords')
    if (records) {
      return records
    }
  } catch (e) {
    console.error('读取兑换记录失败', e)
  }
  return []
}

const saveExchangeRecordsToStorage = (records) => {
  try {
    wx.setStorageSync('exchangeRecords', records)
    if (sync.isOnline()) {
      sync.syncExchangeRecords()
    }
  } catch (e) {
    console.error('保存兑换记录失败', e)
  }
}

const addExchangeRecord = (itemId, itemName, itemPoints) => {
  const records = getExchangeRecordsFromStorage()
  const now = new Date()
  const record = {
    id: Date.now(),
    itemId: itemId,
    itemName: itemName,
    itemPoints: itemPoints,
    date: formatDate(now),
    time: formatTime(now),
    status: 'pending',
    createdAt: now.toISOString()
  }
  records.push(record)
  saveExchangeRecordsToStorage(records)
  return record
}

const updateExchangeRecordStatus = (recordId, status) => {
  const records = getExchangeRecordsFromStorage()
  const index = records.findIndex(record => record.id === recordId)
  if (index !== -1) {
    records[index] = {
      ...records[index],
      status: status,
      updatedAt: new Date().toISOString()
    }
    saveExchangeRecordsToStorage(records)
    return records[index]
  }
  return null
}

const getExchangeRecordsSorted = () => {
  const records = getExchangeRecordsFromStorage()
  return records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

const getUserInfoFromStorage = () => {
  try {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      return userInfo
    }
  } catch (e) {
    console.error('读取用户信息失败', e)
  }
  return {
    nickname: '宝贝',
    avatar: null
  }
}

const saveUserInfoToStorage = (userInfo) => {
  try {
    wx.setStorageSync('userInfo', userInfo)
    if (sync.isOnline()) {
      sync.syncUserInfo()
    }
  } catch (e) {
    console.error('保存用户信息失败', e)
  }
}

const updateUserNickname = (nickname) => {
  const userInfo = getUserInfoFromStorage()
  userInfo.nickname = nickname
  userInfo.updatedAt = new Date().toISOString()
  saveUserInfoToStorage(userInfo)
  return userInfo
}

const updateUserAvatar = (avatar) => {
  const userInfo = getUserInfoFromStorage()
  userInfo.avatar = avatar
  userInfo.updatedAt = new Date().toISOString()
  saveUserInfoToStorage(userInfo)
  return userInfo
}

const resetAllData = () => {
  try {
    // 清空所有本地数据（包括多宝贝隔离数据）
    wx.clearStorageSync()
    try {
      // 立即重建默认宝贝，避免 reLaunch 后出现“无当前宝贝”的空态
      const storage = require('./storage.js')
      storage.initializeApp()
    } catch (e) {
    }
    return true
  } catch (e) {
    console.error('重置数据失败', e)
    return false
  }
}

const getHabitsFromStorage = () => {
  try {
    const habits = wx.getStorageSync('habits')
    if (habits) {
      return habits
    }
  } catch (e) {
    console.error('读取习惯列表失败', e)
  }
  return []
}

module.exports = {
  formatTime,
  formatDate,
  showToast,
  showLoading,
  hideLoading,
  getCheckRecordsFromStorage,
  saveCheckRecordsToStorage,
  isTodayChecked,
  addCheckRecord,
  removeCheckRecord,
  getTodayCheckRecords,
  getHabitStreak,
  getTotalCheckCount,
  getTodayCheckCount,
  getCurrentStreak,
  getCheckDates,
  getCalendarData,
  getPointsRecordsFromStorage,
  savePointsRecordsToStorage,
  addPointsRecord,
  getTotalPoints,
  getPointsRecordsSorted,
  migrateCheckRecordsToPoints,
  getExchangeItemsFromStorage,
  saveExchangeItemsToStorage,
  addExchangeItem,
  updateExchangeItem,
  deleteExchangeItem,
  getExchangeRecordsFromStorage,
  saveExchangeRecordsToStorage,
  addExchangeRecord,
  getUserInfoFromStorage,
  saveUserInfoToStorage,
  updateUserNickname,
  updateUserAvatar,
  resetAllData,
  getHabitsFromStorage
}
