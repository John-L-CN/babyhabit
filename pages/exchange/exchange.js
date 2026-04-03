const util = require('../../utils/util.js')
const app = getApp()

Page({
  data: {
    totalPoints: 0,
    exchangeItems: [],
    isManageMode: false
  },

  onLoad() {
    try {
      this.loadExchangeItems()
      this.setData({
        totalPoints: app.globalData.totalPoints || 0
      })
    } catch (e) {
      console.error('exchange onLoad error:', e)
      this.setData({
        totalPoints: 0,
        exchangeItems: []
      })
    }
  },

  onShow() {
    try {
      this.loadExchangeItems()
      this.setData({
        totalPoints: app.globalData.totalPoints || 0
      })
    } catch (e) {
      console.error('exchange onShow error:', e)
    }
  },

  loadExchangeItems() {
    try {
      let items = util.getExchangeItemsFromStorage()
      if (items.length === 0) {
        items = [
          { id: Date.now() + 1, name: '看一集动画片', icon: '📺', points: 20, createdAt: new Date().toISOString() },
          { id: Date.now() + 2, name: '买一个小玩具', icon: '🎮', points: 50, createdAt: new Date().toISOString() },
          { id: Date.now() + 3, name: '周末去公园', icon: '🌳', points: 80, createdAt: new Date().toISOString() },
          { id: Date.now() + 4, name: '吃一顿大餐', icon: '🍔', points: 100, createdAt: new Date().toISOString() },
          { id: Date.now() + 5, name: '买新绘本', icon: '📖', points: 60, createdAt: new Date().toISOString() },
          { id: Date.now() + 6, name: '玩30分钟游戏', icon: '🎯', points: 30, createdAt: new Date().toISOString() }
        ]
        util.saveExchangeItemsToStorage(items)
      }
      this.setData({
        exchangeItems: items
      })
    } catch (e) {
      console.error('loadExchangeItems error:', e)
      this.setData({
        exchangeItems: []
      })
    }
  },

  toggleManageMode() {
    this.setData({
      isManageMode: !this.data.isManageMode
    })
  },

  exchangeItem(e) {
    if (this.data.isManageMode) {
      return
    }
    const id = e.currentTarget.dataset.id
    const item = this.data.exchangeItems.find(i => i.id === id)
    if (!item) return
    
    if (this.data.totalPoints >= item.points) {
      wx.showModal({
        title: '确认兑换',
        content: `确定用 ${item.points} 积分兑换「${item.name}」吗？`,
        success: (res) => {
          if (res.confirm) {
            app.globalData.totalPoints -= item.points
            util.addPointsRecord('spend', item.points, `兑换：${item.name}`, item.id)
            util.addExchangeRecord(item.id, item.name, item.points)
            app.loadTotalPoints()
            this.setData({
              totalPoints: app.globalData.totalPoints
            })
            util.showToast('兑换成功！', 'success')
          }
        }
      })
    } else {
      const diff = item.points - this.data.totalPoints
      wx.showModal({
        title: '积分不足',
        content: `还差 ${diff} 积分才能兑换「${item.name}」哦，继续加油完成习惯吧！`,
        showCancel: false,
        confirmText: '我知道了'
      })
    }
  },

  editItem(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/exchange-edit/exchange-edit?id=${id}`
    })
  },

  addExchange() {
    wx.navigateTo({
      url: '/pages/exchange-edit/exchange-edit'
    })
  },

  goToRecords() {
    wx.navigateTo({
      url: '/pages/exchange-records/exchange-records'
    })
  }
})
