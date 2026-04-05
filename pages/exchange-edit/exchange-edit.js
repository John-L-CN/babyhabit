const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')

const iconOptions = [
  '🎁', '📺', '🎮', '🌳', '🍔', '📖', '🎯', '🎨', 
  '🏀', '🎪', '🎭', '🎢', '🎡', '🏖️', '🎬', '🎤', 
  '🎧', '📱', '💻', '🖌️', '🧸', '🛒', '🍬', '📚',
  '🎠', '🎢', '🎪', '🎯', '🎲', '🧩', '🚗', '✈️'
]

const categoryOptions = [
  { value: 'daily_entertainment', label: '日常娱乐' },
  { value: 'luxury', label: '奢侈消费' },
  { value: 'weekend_activity', label: '周末活动' },
  { value: 'toy', label: '玩具' }
]

const unlockRequirementOptions = [
  { value: null, label: '无需解锁' },
  { value: 'full_attendance', label: '上周全勤' },
  { value: 'this_week_full_attendance', label: '本周全勤' },
  { value: 'consecutive_two_weeks_full_attendance', label: '连续两周全勤' }
]

const purchaseLimitTypeOptions = [
  { value: null, label: '无限制' },
  { value: 'weekly', label: '每周' },
  { value: 'monthly', label: '每月' }
]

Page({
  data: {
    itemId: null,
    name: '',
    icon: '🎁',
    points: 10,
    category: 'daily_entertainment',
    categoryIndex: 0,
    categoryOptions,
    unlockRequirement: null,
    unlockRequirementIndex: 0,
    unlockRequirementOptions,
    hasPurchaseLimit: false,
    purchaseLimitType: null,
    purchaseLimitTypeIndex: 0,
    purchaseLimitCount: 1,
    purchaseLimitTypeOptions,
    description: '',
    iconOptions: iconOptions,
    showGuide: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        itemId: options.id
      })
      this.loadExchangeItem()
    } else {
      if (!storage.isExchangeGuideShown()) {
        this.setData({ showGuide: true })
        storage.setExchangeGuideShown(true)
      }
    }
  },

  closeGuide() {
    this.setData({ showGuide: false })
  },

  loadExchangeItem() {
    const ctx = business.getCurrentChildContext()
    if (!ctx) return
    
    const items = ctx.getData('exchangeItems', [])
    const item = items.find(i => i.id === this.data.itemId)
    if (item) {
      const categoryIndex = categoryOptions.findIndex(c => c.value === (item.category || 'daily_entertainment'))
      const unlockRequirementIndex = unlockRequirementOptions.findIndex(u => u.value === (item.unlockRequirement || null))
      const purchaseLimitTypeIndex = purchaseLimitTypeOptions.findIndex(p => p.value === (item.purchaseLimit?.type || null))
      
      this.setData({
        name: item.name,
        icon: item.icon,
        points: item.points,
        category: item.category || 'daily_entertainment',
        categoryIndex: categoryIndex >= 0 ? categoryIndex : 0,
        unlockRequirement: item.unlockRequirement || null,
        unlockRequirementIndex: unlockRequirementIndex >= 0 ? unlockRequirementIndex : 0,
        hasPurchaseLimit: !!item.purchaseLimit,
        purchaseLimitType: item.purchaseLimit?.type || null,
        purchaseLimitTypeIndex: purchaseLimitTypeIndex >= 0 ? purchaseLimitTypeIndex : 0,
        purchaseLimitCount: item.purchaseLimit?.count || 1,
        description: item.description || ''
      })
    }
  },

  onNameInput(e) {
    this.setData({
      name: e.detail.value
    })
  },

  onPointsInput(e) {
    const value = e.detail.value
    if (value === '') {
      this.setData({ points: '' })
    } else {
      const points = parseInt(value)
      if (!isNaN(points)) {
        this.setData({ points: points })
      }
    }
  },

  onCategoryChange(e) {
    const index = parseInt(e.detail.value)
    this.setData({
      categoryIndex: index,
      category: this.data.categoryOptions[index].value
    })
  },

  onUnlockRequirementChange(e) {
    const index = parseInt(e.detail.value)
    this.setData({
      unlockRequirementIndex: index,
      unlockRequirement: this.data.unlockRequirementOptions[index].value
    })
  },

  onHasPurchaseLimitChange(e) {
    this.setData({
      hasPurchaseLimit: e.detail.value
    })
  },

  onPurchaseLimitTypeChange(e) {
    const index = parseInt(e.detail.value)
    this.setData({
      purchaseLimitTypeIndex: index,
      purchaseLimitType: this.data.purchaseLimitTypeOptions[index].value
    })
  },

  onPurchaseLimitCountInput(e) {
    const value = e.detail.value
    if (value === '') {
      this.setData({ purchaseLimitCount: '' })
    } else {
      const count = parseInt(value)
      if (!isNaN(count) && count >= 1) {
        this.setData({ purchaseLimitCount: count })
      }
    }
  },

  onDescriptionInput(e) {
    this.setData({
      description: e.detail.value
    })
  },

  onIconSelect(e) {
    const index = e.currentTarget.dataset.index
    this.setData({
      icon: this.data.iconOptions[index]
    })
  },

  saveItem() {
    if (!this.data.name.trim()) {
      wx.showToast({
        title: '请输入物品名称',
        icon: 'none'
      })
      return
    }
    const points = parseInt(this.data.points)
    if (!points || points < 1) {
      wx.showToast({
        title: '所需积分不能少于1',
        icon: 'none'
      })
      return
    }

    let purchaseLimit = null
    if (this.data.hasPurchaseLimit && this.data.purchaseLimitType) {
      const count = parseInt(this.data.purchaseLimitCount)
      if (count && count >= 1) {
        purchaseLimit = {
          type: this.data.purchaseLimitType,
          count: count
        }
      }
    }

    const ctx = business.getCurrentChildContext()
    if (!ctx) {
      wx.showToast({
        title: '请先选择孩子',
        icon: 'none'
      })
      return
    }

    let items = ctx.getData('exchangeItems', [])
    const now = new Date().toISOString()
    
    if (this.data.itemId) {
      const index = items.findIndex(i => i.id === this.data.itemId)
      if (index !== -1) {
        items[index] = {
          ...items[index],
          name: this.data.name.trim(),
          icon: this.data.icon,
          points: this.data.points,
          category: this.data.category,
          purchaseLimit: purchaseLimit,
          unlockRequirement: this.data.unlockRequirement,
          description: this.data.description,
          updatedAt: now
        }
        wx.showToast({
          title: '修改成功！',
          icon: 'success'
        })
      }
    } else {
      items.push({
        id: `item_${Date.now()}`,
        name: this.data.name.trim(),
        icon: this.data.icon,
        points: this.data.points,
        category: this.data.category,
        purchaseLimit: purchaseLimit,
        unlockRequirement: this.data.unlockRequirement,
        description: this.data.description,
        createdAt: now,
        updatedAt: now
      })
      wx.showToast({
        title: '创建成功！',
        icon: 'success'
      })
    }

    ctx.setData('exchangeItems', items)
    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  },

  deleteItem() {
    if (!this.data.itemId) return

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个兑换物品吗？',
      success: (res) => {
        if (res.confirm) {
          const ctx = business.getCurrentChildContext()
          if (ctx) {
            let items = ctx.getData('exchangeItems', [])
            items = items.filter(i => i.id !== this.data.itemId)
            ctx.setData('exchangeItems', items)
          }
          wx.showToast({
            title: '删除成功！',
            icon: 'success'
          })
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        }
      }
    })
  },

  cancel() {
    wx.navigateBack()
  }
})
