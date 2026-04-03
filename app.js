App({
  onLaunch() {
    console.log('宝贝习惯养成小程序启动')
    setTimeout(() => {
      const util = require('./utils/util.js')
      const sync = require('./utils/sync.js')
      util.migrateCheckRecordsToPoints()
      this.loadTotalPoints()
      this.checkLogin().then(() => {
        sync.syncAll().catch(console.error)
        sync.startPeriodicSync(60000)
      })
    }, 100)
  },
  onShow() {
    setTimeout(() => {
      const sync = require('./utils/sync.js')
      sync.checkNetwork().then(online => {
        if (online && this.globalData.isLoggedIn) {
          sync.syncAll().catch(console.error)
        }
      })
    }, 100)
  },
  onHide() {
    
  },
  onError(msg) {
    console.error('小程序错误:', msg)
  },
  
  async checkLogin() {
    const token = wx.getStorageSync('authToken')
    const tokenExpireTime = wx.getStorageSync('tokenExpireTime')
    
    if (token && tokenExpireTime && Date.now() < tokenExpireTime) {
      this.globalData.isLoggedIn = true
      this.globalData.authToken = token
      console.log('用户已登录，token有效')
      return true
    }
    
    console.log('token无效或已过期，尝试重新登录')
    return await this.login()
  },
  
  async login() {
    try {
      const loginRes = await wx.login()
      if (!loginRes.code) {
        console.error('微信登录失败：无法获取code')
        return false
      }
      
      const api = require('./utils/api.js')
      const res = await api.auth.wechatLogin(loginRes.code)
      
      if (res.success) {
        wx.setStorageSync('authToken', res.data.token)
        wx.setStorageSync('userId', res.data.userId)
        wx.setStorageSync('tokenExpireTime', Date.now() + res.data.expiresIn)
        
        this.globalData.isLoggedIn = true
        this.globalData.authToken = res.data.token
        this.globalData.userId = res.data.userId
        
        console.log('登录成功，用户ID:', res.data.userId)
        return true
      } else {
        console.error('登录失败:', res.message)
        return false
      }
    } catch (error) {
      console.error('登录过程出错:', error)
      return false
    }
  },
  
  logout() {
    wx.removeStorageSync('authToken')
    wx.removeStorageSync('userId')
    wx.removeStorageSync('tokenExpireTime')
    
    this.globalData.isLoggedIn = false
    this.globalData.authToken = null
    this.globalData.userId = null
    
    console.log('用户已登出')
  },
  
  loadTotalPoints() {
    try {
      const util = require('./utils/util.js')
      const totalPoints = util.getTotalPoints()
      this.globalData.totalPoints = totalPoints
    } catch (e) {
      console.error('加载总积分失败', e)
    }
  },
  
  globalData: {
    userInfo: null,
    totalPoints: 0,
    habits: [],
    exchanges: [],
    isLoggedIn: false,
    authToken: null,
    userId: null
  }
})
