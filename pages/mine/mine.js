const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')
const app = getApp()

Page({
  data: {
    totalPoints: 0,
    currentChild: null,
    children: []
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const totalPoints = business.getTotalPoints()
    const currentChild = app.getCurrentChild()
    const children = storage.getChildren()
    
    app.globalData.totalPoints = totalPoints
    this.setData({
      totalPoints,
      currentChild,
      children
    })
  },

  openChildManager() {
    wx.navigateTo({
      url: '/pages/children/children'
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

  goToWishlist() {
    wx.navigateTo({
      url: '/pages/wishlist/wishlist'
    })
  },

  menuClick(e) {
    const key = e.currentTarget.dataset.key
    if (key === 'help') {
      wx.navigateTo({
        url: '/pages/guide/guide?mode=help'
      })
    } else if (key === 'points') {
      wx.navigateTo({
        url: '/pages/points/points'
      })
    } else if (key === 'exchange') {
      wx.navigateTo({
        url: '/pages/exchange-records/exchange-records'
      })
    } else if (key === 'admin') {
      wx.navigateTo({
        url: '/pages/admin/admin'
      })
    } else if (key === 'settings') {
      wx.navigateTo({
        url: '/pages/settings/settings'
      })
    } else if (key === 'about') {
      wx.showModal({
        title: '关于',
        content: '宝贝习惯养成小程序 v1.0.7\n\n帮助宝贝养成良好的习惯，快乐成长！\n\n纯本地运行，数据安全在您手中',
        showCancel: false
      })
    }
  }
})
