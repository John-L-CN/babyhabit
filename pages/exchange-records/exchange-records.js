const util = require('../../utils/util.js')

Page({
  data: {
    exchangeRecords: []
  },

  onLoad() {
    this.loadExchangeRecords()
  },

  onShow() {
    this.loadExchangeRecords()
  },

  loadExchangeRecords() {
    try {
      const records = util.getExchangeRecordsSorted()
      this.setData({
        exchangeRecords: records
      })
    } catch (e) {
      console.error('加载兑换记录失败', e)
    }
  },

  confirmExchange(e) {
    const recordId = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认兑现',
      content: '确定已兑现该奖励吗？',
      success: (res) => {
        if (res.confirm) {
          util.updateExchangeRecordStatus(recordId, 'completed')
          this.loadExchangeRecords()
          util.showToast('已确认兑现！', 'success')
        }
      }
    })
  }
})
