const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')
const app = getApp()

Page({
  data: {
    exchangeRecords: [],
    currentChild: null
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const ctx = business.getCurrentChildContext()
    let exchangeRecords = []
    if (ctx) {
      exchangeRecords = ctx.getData('exchangeRecords', [])
    }
    
    exchangeRecords = exchangeRecords.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    
    const currentChild = app.getCurrentChild()
    
    this.setData({
      exchangeRecords,
      currentChild
    })
  },

  confirmExchange(e) {
    const recordId = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认兑现',
      content: '确定已兑现该奖励吗？',
      success: (res) => {
        if (res.confirm) {
          const ctx = business.getCurrentChildContext()
          if (ctx) {
            const records = ctx.getData('exchangeRecords', [])
            const recordIndex = records.findIndex(r => r.id === recordId)
            if (recordIndex !== -1) {
              records[recordIndex].status = 'completed'
              records[recordIndex].completedAt = new Date().toISOString()
              ctx.setData('exchangeRecords', records)
            }
          }
          this.loadData()
          wx.showToast({
            title: '已确认兑现！',
            icon: 'success'
          })
        }
      }
    })
  },

  getStatusClass(status) {
    return status === 'completed' ? 'completed' : 'pending'
  },

  getStatusText(status) {
    return status === 'completed' ? '已兑现' : '待兑现'
  }
})
