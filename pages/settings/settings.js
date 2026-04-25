const util = require('../../utils/util.js')

Page({
  data: {},

  onLoad() {},

  onShow() {},

  resetData() {
    wx.showModal({
      title: '确认重置',
      content: '确定要清空所有数据重新开始吗？此操作不可恢复！',
      confirmColor: '#FF4D4F',
      success(res) {
        if (res.confirm) {
          const success = util.resetAllData()
          if (success) {
            util.showToast('数据重置成功', 'success')
            setTimeout(() => {
              wx.reLaunch({
                url: '/pages/home/home'
              })
            }, 1500)
          } else {
            util.showToast('数据重置失败')
          }
        }
      }
    })
  }
})
