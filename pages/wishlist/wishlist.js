const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')
const app = getApp()

Page({
  data: {
    wishlist: [],
    currentGoal: null,
    goalProgress: null,
    totalPoints: 0,
    showGuide: false
  },

  onLoad() {
    if (!storage.isWishlistGuideShown()) {
      this.setData({ showGuide: true })
      storage.setWishlistGuideShown(true)
    }
    this.loadData()
  },

  closeGuide() {
    this.setData({ showGuide: false })
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const wishlist = business.getWishlist()
    const currentGoal = business.getCurrentGoal()
    const goalProgress = business.getGoalProgress()
    const totalPoints = business.getTotalPoints()
    
    const wishlistWithProgress = wishlist.map(item => {
      const percentage = Math.min(100, Math.round((totalPoints / item.targetPoints) * 100))
      return {
        ...item,
        currentPoints: totalPoints,
        percentage
      }
    })
    
    this.setData({
      wishlist: wishlistWithProgress,
      currentGoal,
      goalProgress,
      totalPoints
    })
  },

  removeFromWishlist(e) {
    const wishlistItemId = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认移除',
      content: '确定要从心愿单中移除吗？',
      success: (res) => {
        if (res.confirm) {
          business.removeFromWishlist(wishlistItemId)
          wx.showToast({
            title: '已移除',
            icon: 'success'
          })
          this.loadData()
        }
        app.refreshTotalPoints()
      }
    })
  },

  setAsGoal(e) {
    const wishlistItemId = e.currentTarget.dataset.id
    business.setCurrentGoal(wishlistItemId)
    wx.showToast({
      title: '已设为目标',
      icon: 'success'
    })
    this.loadData()
  },

  clearGoal() {
    wx.showModal({
      title: '取消目标',
      content: '确定要取消当前目标吗？',
      success: (res) => {
        if (res.confirm) {
          const ctx = business.getCurrentChildContext()
          if (ctx) {
            ctx.setData('currentGoal', null)
          }
          wx.showToast({
            title: '已取消',
            icon: 'success'
          })
          this.loadData()
        }
      }
    })
  },

  goToExchange() {
    wx.switchTab({
      url: '/pages/exchange/exchange'
    })
  }
})
