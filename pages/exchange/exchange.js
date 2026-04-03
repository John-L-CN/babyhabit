const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')
const app = getApp()

Page({
  data: {
    totalPoints: 0,
    exchangeItems: [],
    wishlist: [],
    currentGoal: null,
    currentChild: null,
    children: [],
    goalProgress: null
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const ctx = business.getCurrentChildContext()
    if (!ctx) return
    
    // 确保数据已初始化
    storage.ensureChildDataInitialized(ctx.childId)
    
    // 读取商品数据
    let items = ctx.getData('exchangeItems', [])
    
    // 双重检查：如果仍然无效，强制使用默认数据
    if (!storage.isValidExchangeItems(items)) {
      items = storage.getDefaultExchangeItems()
      ctx.setData('exchangeItems', items)
    }
    
    const enrichedItems = items.map(item => {
      const check = business.canPurchaseItem(item)
      return {
        ...item,
        canPurchase: check.canPurchase,
        reason: check.reason,
        locked: check.locked,
        soldOut: check.soldOut,
        inWishlist: this.isInWishlist(item.id)
      }
    })
    
    const wishlist = business.getWishlist()
    const currentGoal = business.getCurrentGoal()
    const totalPoints = business.getTotalPoints()
    const currentChild = app.getCurrentChild()
    const children = storage.getChildren()
    
    let goalProgress = null
    if (currentGoal) {
      const progress = business.getGoalProgress()
      goalProgress = {
        ...currentGoal,
        currentPoints: progress.currentPoints,
        targetPoints: progress.targetPoints,
        percentage: progress.percentage
      }
    }
    
    app.globalData.totalPoints = totalPoints
    this.setData({
      exchangeItems: enrichedItems,
      wishlist,
      currentGoal,
      totalPoints,
      currentChild,
      children,
      goalProgress
    })
  },

  showChildSelector() {
    const children = this.data.children
    if (children.length <= 1) {
      wx.showToast({
        title: '只有一个宝贝',
        icon: 'none'
      })
      return
    }

    const itemList = children.map(child => child.name)
    itemList.push('管理宝贝')

    wx.showActionSheet({
      itemList: itemList,
      success: (res) => {
        if (res.tapIndex === children.length) {
          wx.navigateTo({
            url: '/pages/children/children'
          })
        } else {
          const selectedChild = children[res.tapIndex]
          storage.setCurrentChildId(selectedChild.id)
          
          // 确保新宝贝的数据已初始化
          storage.ensureChildDataInitialized(selectedChild.id)
          
          app.refreshTotalPoints()
          this.loadData()
          wx.showToast({
            title: `已切换到${selectedChild.name}`,
            icon: 'success'
          })
        }
      }
    })
  },

  isInWishlist(itemId) {
    const wishlist = business.getWishlist()
    return wishlist.some(w => w.itemId === itemId)
  },

  toggleWishlist(e) {
    const item = e.currentTarget.dataset.item
    const inWishlist = this.isInWishlist(item.id)
    
    if (inWishlist) {
      const wishlistItem = business.getWishlist().find(w => w.itemId === item.id)
      if (wishlistItem) {
        business.removeFromWishlist(wishlistItem.id)
      }
    } else {
      business.addToWishlist(item)
    }
    
    this.loadData()
  },

  exchangeItem(e) {
    const item = e.currentTarget.dataset.item
    const check = business.canPurchaseItem(item)
    
    if (!check.canPurchase) {
      if (check.locked) {
        wx.showModal({
          title: '无法购买',
          content: check.reason,
          showCancel: false
        })
      } else if (check.soldOut) {
        wx.showModal({
          title: '已售罄',
          content: check.reason,
          showCancel: false
        })
      } else if (check.reason === '积分不足') {
        const diff = item.points - this.data.totalPoints
        wx.showModal({
          title: '积分不足',
          content: `还差 ${diff} 积分才能兑换「${item.name}」哦，继续加油完成习惯吧！`,
          showCancel: false,
          confirmText: '我知道了'
        })
      }
      return
    }
    
    let content = `确定用 ${item.points} 积分兑换「${item.name}」吗？`
    const currentGoal = business.getCurrentGoal()
    
    if (currentGoal !== null) {
      content = `如果看电视，你的大玩具进度条会倒退哦，确定要看吗？`
    }
    
    wx.showModal({
      title: '确认兑换',
      content: content,
      success: (res) => {
        if (res.confirm) {
          business.purchaseItem(item)
          app.refreshTotalPoints()
          wx.showToast({
            title: '兑换成功！',
            icon: 'success'
          })
          this.loadData()
        }
      }
    })
  },

  goToWishlist() {
    wx.navigateTo({
      url: '/pages/wishlist/wishlist'
    })
  },

  goToRecords() {
    wx.navigateTo({
      url: '/pages/exchange-records/exchange-records'
    })
  },

  getCategoryName(category) {
    const names = {
      'daily_entertainment': '日常娱乐',
      'luxury': '高耗奢侈品',
      'weekend_activity': '周末大活动',
      'toy': '实物玩具'
    }
    return names[category] || category
  },

  goToAddItem() {
    wx.navigateTo({
      url: '/pages/exchange-edit/exchange-edit'
    })
  },

  goToEditItem(e) {
    const item = e.currentTarget.dataset.item
    wx.navigateTo({
      url: `/pages/exchange-edit/exchange-edit?id=${item.id}`
    })
  }
})
