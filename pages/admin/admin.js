const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')
const app = getApp()

Page({
  data: {
    children: [],
    currentChildId: '',
    currentChild: null,
    totalPoints: 0,
    pointsInput: '',
    reasonInput: '',
    operationType: 'add',
    pointsRecords: []
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const children = storage.getChildren()
    let currentChildId = this.data.currentChildId || storage.getCurrentChildId()
    let currentChild = children.find(c => c.id === currentChildId)
    
    if (!currentChild && children.length > 0) {
      currentChildId = children[0].id
      currentChild = children[0]
    }

    storage.setCurrentChildId(currentChildId)
    storage.ensureChildDataInitialized(currentChildId)

    const totalPoints = business.getTotalPoints()
    const ctx = business.getCurrentChildContext()
    let pointsRecords = []
    if (ctx) {
      pointsRecords = ctx.getData('pointsRecords', [])
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 20)
    }

    this.setData({
      children,
      currentChildId,
      currentChild,
      totalPoints,
      pointsRecords
    })
  },

  switchChild(e) {
    const childId = e.currentTarget.dataset.id
    storage.setCurrentChildId(childId)
    storage.ensureChildDataInitialized(childId)
    this.setData({ currentChildId: childId })
    this.loadData()
  },

  onOperationChange(e) {
    this.setData({
      operationType: e.currentTarget.dataset.type
    })
  },

  onPointsInput(e) {
    this.setData({
      pointsInput: e.detail.value
    })
  },

  onReasonInput(e) {
    this.setData({
      reasonInput: e.detail.value
    })
  },

  quickPoints(e) {
    const points = e.currentTarget.dataset.points
    this.setData({
      pointsInput: String(points)
    })
  },

  submitPoints() {
    const points = parseInt(this.data.pointsInput)
    if (!points || points <= 0) {
      wx.showToast({ title: '请输入有效积分', icon: 'none' })
      return
    }

    const type = this.data.operationType
    const reason = this.data.reasonInput.trim() || (type === 'add' ? '管理员增加积分' : '管理员减少积分')

    wx.showModal({
      title: '确认操作',
      content: `确定要${type === 'add' ? '增加' : '减少'} ${points} 积分吗？\n原因：${reason}`,
      confirmColor: type === 'add' ? '#4CAF50' : '#FF4D4F',
      success: (res) => {
        if (res.confirm) {
          this.doAdjustPoints(type, points, reason)
        }
      }
    })
  },

  doAdjustPoints(type, points, reason) {
    const recordType = type === 'add' ? 'earn' : 'spend'
    business.addPointsRecord(recordType, points, reason)

    const totalPoints = business.getTotalPoints()
    app.globalData.totalPoints = totalPoints

    this.setData({
      totalPoints,
      pointsInput: '',
      reasonInput: ''
    })

    this.loadData()

    wx.showToast({
      title: type === 'add' ? `已增加 ${points} 积分` : `已减少 ${points} 积分`,
      icon: 'success'
    })
  }
})
