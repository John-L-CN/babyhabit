const formatDate = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}-${month < 10 ? '0' + month : month}-${day < 10 ? '0' + day : day}`
}

const getStorageKey = (childId, dataType) => {
  if (childId) {
    return `child_${childId}_${dataType}`
  }
  return dataType
}

const CHILD_SCHEMA_VERSION = 1

const deepClone = (value) => {
  try {
    return JSON.parse(JSON.stringify(value))
  } catch (e) {
    return value
  }
}

const isValidHabits = (habits) => {
  return Array.isArray(habits) && habits.length > 0 && habits.every(h =>
    h && h.id && h.name && h.icon && (h.points !== undefined && h.points !== null)
  )
}

const isValidExchangeItems = (items) => {
  return Array.isArray(items) && items.length > 0 && items.every(item =>
    item && item.id && item.name && item.icon && (item.points !== undefined && item.points !== null)
  )
}

const normalizeHabits = (habits) => {
  if (!Array.isArray(habits) || habits.length === 0) {
    return null
  }

  // 去重：同 id 保留最后一个
  const byId = new Map()
  for (const habit of habits) {
    if (habit && habit.id) {
      byId.set(habit.id, habit)
    }
  }
  
  const result = Array.from(byId.values())
  return result.length > 0 ? result : null
}

const getChildren = () => {
  try {
    const children = wx.getStorageSync('children')
    if (children && Array.isArray(children)) {
      return children
    }
  } catch (e) {
    console.error('读取孩子列表失败', e)
  }
  return []
}

const saveChildren = (children) => {
  try {
    wx.setStorageSync('children', children)
  } catch (e) {
    console.error('保存孩子列表失败', e)
  }
}

const getCurrentChildId = () => {
  try {
    return wx.getStorageSync('currentChildId') || null
  } catch (e) {
    console.error('读取当前孩子ID失败', e)
    return null
  }
}

const setCurrentChildId = (childId) => {
  try {
    wx.setStorageSync('currentChildId', childId)
  } catch (e) {
    console.error('保存当前孩子ID失败', e)
  }
}

const addChild = (name, avatar = null) => {
  const children = getChildren()
  const templateChildId = children.length > 0 ? children[0].id : null
  const now = new Date()
  const child = {
    id: `child_${Date.now()}`,
    name: name,
    avatar: avatar,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  }
  children.push(child)
  saveChildren(children)
  
  // 为每个新添加的宝贝初始化数据
  createChildData(child.id, { templateChildId })
  
  if (children.length === 1) {
    setCurrentChildId(child.id)
  }
  
  return child
}

const updateChild = (childId, name, avatar) => {
  const children = getChildren()
  const index = children.findIndex(c => c.id === childId)
  if (index !== -1) {
    children[index] = {
      ...children[index],
      name: name,
      avatar: avatar,
      updatedAt: new Date().toISOString()
    }
    saveChildren(children)
    return children[index]
  }
  return null
}

const deleteChild = (childId) => {
  let children = getChildren()
  children = children.filter(c => c.id !== childId)
  saveChildren(children)
  
  const currentChildId = getCurrentChildId()
  if (currentChildId === childId && children.length > 0) {
    setCurrentChildId(children[0].id)
    ensureChildDataInitialized(children[0].id)
  }
}

const getChildData = (childId, dataType, defaultValue = []) => {
  try {
    const key = getStorageKey(childId, dataType)
    const data = wx.getStorageSync(key)
    if (data !== undefined && data !== null) {
      return data
    }
  } catch (e) {
    console.error(`读取孩子${childId}的${dataType}失败`, e)
  }
  return defaultValue
}

const setChildData = (childId, dataType, data) => {
  try {
    const key = getStorageKey(childId, dataType)
    wx.setStorageSync(key, data)
  } catch (e) {
    console.error(`保存孩子${childId}的${dataType}失败`, e)
  }
}

const getChildMeta = (childId) => {
  return getChildData(childId, 'meta', null)
}

const setChildMeta = (childId, meta) => {
  setChildData(childId, 'meta', meta)
}

const getTemplateConfig = (templateChildId) => {
  if (!templateChildId) {
    return {
      habits: getDefaultHabits(),
      exchangeItems: getDefaultExchangeItems()
    }
  }

  const templateHabits = getChildData(templateChildId, 'habits', [])
  const templateItems = getChildData(templateChildId, 'exchangeItems', [])

  return {
    habits: isValidHabits(templateHabits) ? deepClone(templateHabits) : getDefaultHabits(),
    exchangeItems: isValidExchangeItems(templateItems) ? deepClone(templateItems) : getDefaultExchangeItems()
  }
}

const getDefaultHabits = () => {
  const now = new Date()
  return [
    {
      id: 'habit_brush_teeth',
      attendanceRequired: true,
      name: '自己刷牙',
      icon: '🦷',
      points: 4,
      category: 'basic',
      frequency: 'daily',
      maxPerDay: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'habit_tidy_toys',
      attendanceRequired: true,
      name: '整理玩具',
      icon: '🧸',
      points: 4,
      category: 'basic',
      frequency: 'daily',
      maxPerDay: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'habit_sleep_on_time',
      attendanceRequired: true,
      name: '按时睡觉',
      icon: '😴',
      points: 6,
      category: 'core',
      frequency: 'daily',
      maxPerDay: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'habit_learn_english',
      attendanceRequired: true,
      name: '学英语',
      icon: '📚',
      points: 6,
      category: 'core',
      frequency: 'daily',
      maxPerDay: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'habit_no_crying',
      attendanceRequired: false,
      name: '今日不哭',
      icon: '😊',
      points: 2,
      category: 'basic',
      frequency: 'daily',
      maxPerDay: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  ]
}

const getDefaultExchangeItems = () => {
  const now = new Date()
  return [
    {
      id: 'item_park',
      name: '去公园玩',
      icon: '🌳',
      points: 10,
      category: 'daily_entertainment',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '约10元成本。最便宜的消遣，鼓励户外活动。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_game_device',
      name: '玩1次娱乐设备',
      icon: '🎮',
      points: 20,
      category: 'daily_entertainment',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '约20元成本。碎片化娱乐。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_new_book',
      name: '买新绘本',
      icon: '📖',
      points: 30,
      category: 'weekend_activity',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '精神食粮，性价比故意设定得比"糖"高。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_amusement_park',
      name: '去游乐园',
      icon: '🎡',
      points: 40,
      category: 'weekend_activity',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '约40元成本。周末主要大活。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_watch_tv',
      name: '看电视 (30分钟)',
      icon: '📺',
      points: 45,
      category: 'daily_entertainment',
      purchaseLimit: { type: 'weekly', count: 2 },
      unlockRequirement: null,
      description: '价格极高！旨在大幅挤压看电视的时间。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_candy',
      name: '吃一颗糖',
      icon: '🍬',
      points: 30,
      category: 'luxury',
      purchaseLimit: { type: 'weekly', count: 1 },
      unlockRequirement: 'this_week_full_attendance',
      description: '需满足"本周打卡全勤"才可兑换。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_supermarket_snacks',
      name: '超市零食自由行',
      icon: '🛒',
      points: 80,
      category: 'luxury',
      purchaseLimit: { type: 'monthly', count: 2 },
      unlockRequirement: 'consecutive_two_weeks_full_attendance',
      description: '需满足"连续两周打卡全勤"才可兑换。顶级消费（约30元额度）。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_buffet',
      name: '吃自助餐',
      icon: '🍽️',
      points: 140,
      category: 'weekend_activity',
      purchaseLimit: null,
      unlockRequirement: null,
      isWishlistTarget: true,
      description: '约140元成本。需要每周省吃俭用，攒至少两周才能兑换。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_toy_20',
      name: '20元以内玩具',
      icon: '🎁',
      points: 20,
      category: 'toy',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '满足日常小惊喜。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_toy_50',
      name: '50元以内玩具',
      icon: '🎁',
      points: 50,
      category: 'toy',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '需要当周稍微克制消费。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_toy_100',
      name: '100元以内大玩具',
      icon: '🎁',
      points: 100,
      category: 'toy',
      purchaseLimit: null,
      unlockRequirement: null,
      isWishlistTarget: true,
      description: '需要长期规划，建立"储蓄账户"。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  ]
}

const createChildData = (childId, { templateChildId = null } = {}) => {
  const template = getTemplateConfig(templateChildId)

  setChildData(childId, 'habits', template.habits)
  setChildData(childId, 'exchangeItems', template.exchangeItems)
  setChildData(childId, 'checkRecords', [])
  setChildData(childId, 'pointsRecords', [])
  setChildData(childId, 'exchangeRecords', [])
  setChildData(childId, 'wishlist', [])
  setChildData(childId, 'currentGoal', null)
  setChildData(childId, 'weeklyPurchaseCount', {})
  setChildData(childId, 'monthlyPurchaseCount', {})
  setChildData(childId, 'lastFullAttendanceWeek', null)
  setChildMeta(childId, {
    schemaVersion: CHILD_SCHEMA_VERSION,
    initializedAt: new Date().toISOString()
  })
}

const ensureChildDataInitialized = (childId) => {
  if (!childId) return

  const meta = getChildMeta(childId)
  if (!meta || meta.schemaVersion !== CHILD_SCHEMA_VERSION) {
    setChildMeta(childId, {
      schemaVersion: CHILD_SCHEMA_VERSION,
      initializedAt: meta && meta.initializedAt ? meta.initializedAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })
  }

  // 初始化习惯数据
  const habits = getChildData(childId, 'habits', null)
  if (!isValidHabits(habits)) {
    setChildData(childId, 'habits', getDefaultHabits())
  } else {
    // 去重
    const normalizedHabits = normalizeHabits(habits)
    if (normalizedHabits && normalizedHabits.length !== habits.length) {
      setChildData(childId, 'habits', normalizedHabits)
    }
  }

  // 初始化兑换商品数据
  const exchangeItems = getChildData(childId, 'exchangeItems', null)
  if (!isValidExchangeItems(exchangeItems)) {
    setChildData(childId, 'exchangeItems', getDefaultExchangeItems())
  }

  // 初始化其他数据
  const maybeInit = (dataType, defaultValue) => {
    const value = getChildData(childId, dataType, undefined)
    if (value === undefined || value === null) {
      setChildData(childId, dataType, defaultValue)
    }
  }

  maybeInit('checkRecords', [])
  maybeInit('pointsRecords', [])
  maybeInit('exchangeRecords', [])
  maybeInit('wishlist', [])
  maybeInit('currentGoal', null)
  maybeInit('weeklyPurchaseCount', {})
  maybeInit('monthlyPurchaseCount', {})
  maybeInit('lastFullAttendanceWeek', null)
}

const migrateOldData = () => {
  const children = getChildren()
  if (children.length > 0) {
    return
  }
  
  const hasOldData = checkOldDataExists()
  if (!hasOldData) {
    return
  }
  
  const child = addChild('宝贝', null)
  
  const oldDataTypes = [
    'checkRecords', 'pointsRecords', 'exchangeItems', 
    'exchangeRecords', 'habits'
  ]
  
  oldDataTypes.forEach(dataType => {
    try {
      const oldData = wx.getStorageSync(dataType)
      if (oldData) {
        setChildData(child.id, dataType, oldData)
      }
    } catch (e) {
      console.error(`迁移${dataType}失败`, e)
    }
  })
}

const checkOldDataExists = () => {
  const oldDataTypes = [
    'checkRecords', 'pointsRecords', 'exchangeItems', 
    'exchangeRecords', 'habits'
  ]
  
  for (const dataType of oldDataTypes) {
    try {
      const data = wx.getStorageSync(dataType)
      if (data && (Array.isArray(data) ? data.length > 0 : true)) {
        return true
      }
    } catch (e) {
    }
  }
  return false
}

const initializeApp = () => {
  migrateOldData()
  
  let children = getChildren()
  if (children.length === 0) {
    const child = addChild('宝贝', null)
    children = [child]
  }
  
  let currentChildId = getCurrentChildId()
  if (!currentChildId || !children.find(c => c.id === currentChildId)) {
    setCurrentChildId(children[0].id)
    currentChildId = children[0].id
  }

  ensureChildDataInitialized(currentChildId)
}

const getWeekRange = (date = new Date()) => {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(d.setDate(diff))
  monday.setHours(0, 0, 0, 0)
  
  const sunday = new Date(monday)
  sunday.setDate(sunday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)
  
  return {
    start: formatDate(monday),
    end: formatDate(sunday),
    weekKey: `${monday.getFullYear()}_${monday.getMonth() + 1}_${monday.getDate()}`
  }
}

const getMonthKey = (date = new Date()) => {
  return `${date.getFullYear()}_${date.getMonth() + 1}`
}

const isGuideCompleted = () => {
  try {
    return wx.getStorageSync('guideCompleted') || false
  } catch (e) {
    console.error('读取引导状态失败', e)
    return false
  }
}

const setGuideCompleted = (completed) => {
  try {
    wx.setStorageSync('guideCompleted', completed)
  } catch (e) {
    console.error('保存引导状态失败', e)
  }
}

const isHabitGuideShown = () => {
  try {
    return wx.getStorageSync('habitGuideShown') || false
  } catch (e) {
    console.error('读取习惯引导状态失败', e)
    return false
  }
}

const setHabitGuideShown = (shown) => {
  try {
    wx.setStorageSync('habitGuideShown', shown)
  } catch (e) {
    console.error('保存习惯引导状态失败', e)
  }
}

const isExchangeGuideShown = () => {
  try {
    return wx.getStorageSync('exchangeGuideShown') || false
  } catch (e) {
    console.error('读取商品引导状态失败', e)
    return false
  }
}

const setExchangeGuideShown = (shown) => {
  try {
    wx.setStorageSync('exchangeGuideShown', shown)
  } catch (e) {
    console.error('保存商品引导状态失败', e)
  }
}

const isWishlistGuideShown = () => {
  try {
    return wx.getStorageSync('wishlistGuideShown') || false
  } catch (e) {
    console.error('读取心愿单引导状态失败', e)
    return false
  }
}

const setWishlistGuideShown = (shown) => {
  try {
    wx.setStorageSync('wishlistGuideShown', shown)
  } catch (e) {
    console.error('保存心愿单引导状态失败', e)
  }
}

const isChildrenGuideShown = () => {
  try {
    return wx.getStorageSync('childrenGuideShown') || false
  } catch (e) {
    console.error('读取宝贝管理引导状态失败', e)
    return false
  }
}

const setChildrenGuideShown = (shown) => {
  try {
    wx.setStorageSync('childrenGuideShown', shown)
  } catch (e) {
    console.error('保存宝贝管理引导状态失败', e)
  }
}

module.exports = {
  formatDate,
  getChildren,
  saveChildren,
  getCurrentChildId,
  setCurrentChildId,
  addChild,
  updateChild,
  deleteChild,
  getChildData,
  setChildData,
  isValidHabits,
  isValidExchangeItems,
  getDefaultHabits,
  getDefaultExchangeItems,
  createChildData,
  ensureChildDataInitialized,
  initializeApp,
  getWeekRange,
  getMonthKey,
  isGuideCompleted,
  setGuideCompleted,
  isHabitGuideShown,
  setHabitGuideShown,
  isExchangeGuideShown,
  setExchangeGuideShown,
  isWishlistGuideShown,
  setWishlistGuideShown,
  isChildrenGuideShown,
  setChildrenGuideShown
}
