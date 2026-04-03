const util = require('../../utils/util.js')
const app = getApp()

Page({
  data: {
    totalPoints: 0,
    userInfo: {
      nickname: '宝贝',
      avatar: null
    },
    isLoggedIn: false,
    loginStatus: '未登录'
  },

  onLoad() {
    try {
      this.loadTotalPoints()
      this.loadUserInfo()
      this.updateLoginStatus()
    } catch (e) {
      console.error('mine onLoad error:', e)
    }
  },

  onShow() {
    try {
      this.loadTotalPoints()
      this.loadUserInfo()
      this.updateLoginStatus()
    } catch (e) {
      console.error('mine onShow error:', e)
    }
  },

  loadTotalPoints() {
    try {
      const totalPoints = util.getTotalPoints()
      app.globalData.totalPoints = totalPoints
      this.setData({
        totalPoints: totalPoints
      })
    } catch (e) {
      console.error('计算总积分失败', e)
    }
  },

  loadUserInfo() {
    const userInfo = util.getUserInfoFromStorage()
    this.setData({
      userInfo: userInfo
    })
  },

  updateLoginStatus() {
    const isLoggedIn = app.globalData.isLoggedIn
    const userId = app.globalData.userId
    
    this.setData({
      isLoggedIn: isLoggedIn,
      loginStatus: isLoggedIn ? `已登录 (${userId ? userId.substring(0, 12) + '...' : ''})` : '未登录'
    })
  },

  async handleLogin() {
    if (this.data.isLoggedIn) {
      wx.showModal({
        title: '确认登出',
        content: '登出后数据将不会同步到服务器，确定要登出吗？',
        success: (res) => {
          if (res.confirm) {
            app.logout()
            this.updateLoginStatus()
            wx.showToast({
              title: '已登出',
              icon: 'success'
            })
          }
        }
      })
    } else {
      wx.showLoading({
        title: '登录中...',
        mask: true
      })
      
      try {
        const success = await app.login()
        wx.hideLoading()
        
        if (success) {
          this.updateLoginStatus()
          wx.showToast({
            title: '登录成功',
            icon: 'success'
          })
          
          const sync = require('../../utils/sync.js')
          sync.syncAll().catch(console.error)
        } else {
          wx.showToast({
            title: '登录失败',
            icon: 'error'
          })
        }
      } catch (error) {
        wx.hideLoading()
        console.error('登录出错:', error)
        wx.showToast({
          title: '登录失败',
          icon: 'error'
        })
      }
    }
  },

  menuClick(e) {
    const key = e.currentTarget.dataset.key
    if (key === 'points') {
      wx.navigateTo({
        url: '/pages/points/points'
      })
    } else if (key === 'exchange') {
      wx.navigateTo({
        url: '/pages/exchange-records/exchange-records'
      })
    } else if (key === 'settings') {
      wx.navigateTo({
        url: '/pages/settings/settings'
      })
    } else if (key === 'about') {
      wx.showModal({
        title: '关于',
        content: '宝贝习惯养成小程序 v1.0.0\n\n帮助宝贝养成良好的习惯，快乐成长！\n\n支持微信登录，数据云端同步',
        showCancel: false
      })
    }
  }
})
