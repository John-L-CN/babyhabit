const util = require('../../utils/util.js')
const app = getApp()

Page({
  data: {
    totalPoints: 0,
    pointsRecords: []
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    this.loadTotalPoints()
    this.loadPointsRecords()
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

  loadPointsRecords() {
    try {
      const records = util.getPointsRecordsSorted()
      this.setData({
        pointsRecords: records
      })
    } catch (e) {
      console.error('加载积分记录失败', e)
    }
  }
})
