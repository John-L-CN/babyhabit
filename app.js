const storage = require('./utils/storage.js')
const business = require('./utils/business.js')

App({
  onLaunch() {
    console.log('宝贝习惯养成小程序启动')
    
    setTimeout(() => {
      storage.initializeApp()
      this.loadTotalPoints()
      this.checkFirstLaunch()
    }, 100)
  },
  
  checkFirstLaunch() {
    if (!storage.isGuideCompleted()) {
      wx.redirectTo({
        url: '/pages/guide/guide'
      })
    }
  },
  
  onShow() {
  },
  
  onHide() {
  },
  
  onError(msg) {
    console.error('小程序错误:', msg)
  },
  
  loadTotalPoints() {
    try {
      const totalPoints = business.getTotalPoints()
      this.globalData.totalPoints = totalPoints
    } catch (e) {
      console.error('加载总积分失败', e)
    }
  },
  
  refreshTotalPoints() {
    this.loadTotalPoints()
  },
  
  getCurrentChild() {
    const children = storage.getChildren()
    const currentChildId = storage.getCurrentChildId()
    return children.find(c => c.id === currentChildId) || null
  },
  
  globalData: {
    totalPoints: 0
  }
})
