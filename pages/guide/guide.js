const storage = require('../../utils/storage.js')

Page({
  data: {
    currentStep: 0,
    steps: 7,
    isHelpMode: false
  },

  onLoad(options) {
    if (options.mode === 'help') {
      wx.setNavigationBarTitle({
        title: '使用帮助'
      })
      this.setData({
        isHelpMode: true
      })
    } else {
      if (storage.isGuideCompleted()) {
        wx.switchTab({
          url: '/pages/home/home'
        })
        return
      }
      this.setData({
        isHelpMode: false
      })
    }
  },

  onSwiperChange(e) {
    this.setData({
      currentStep: e.detail.current
    })
  },

  startUsing() {
    storage.setGuideCompleted(true)
    wx.switchTab({
      url: '/pages/home/home'
    })
  },

  skipGuide() {
    storage.setGuideCompleted(true)
    wx.switchTab({
      url: '/pages/home/home'
    })
  },

  goBack() {
    wx.navigateBack()
  }
})
