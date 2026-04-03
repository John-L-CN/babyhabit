const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')
const app = getApp()

Page({
  data: {
    totalPoints: 0,
    pointsRecords: [],
    statistics: null,
    timeRange: 'week',
    currentChild: null
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const totalPoints = business.getTotalPoints()
    const ctx = business.getCurrentChildContext()
    let pointsRecords = []
    if (ctx) {
      pointsRecords = ctx.getData('pointsRecords', [])
    }
    
    pointsRecords = pointsRecords.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    
    const statistics = business.getPointsStatistics(this.data.timeRange)
    const currentChild = app.getCurrentChild()
    
    app.globalData.totalPoints = totalPoints
    this.setData({
      totalPoints,
      pointsRecords,
      statistics,
      currentChild
    })
  },

  switchTimeRange(e) {
    const timeRange = e.currentTarget.dataset.range
    this.setData({ timeRange })
    this.loadData()
  },

  getRecordTypeClass(type) {
    return type === 'earn' ? 'earn' : 'spend'
  },

  getRecordTypeText(type) {
    return type === 'earn' ? '+' : '-'
  }
})
