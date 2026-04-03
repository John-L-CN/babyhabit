const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')
const app = getApp()

Page({
  data: {
    currentChild: null,
    currentGoal: null,
    goalProgress: null,
    showAddModal: false,
    newGoal: {
      name: '',
      points: 0,
      icon: '🎁'
    }
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const currentChild = app.getCurrentChild()
    const currentGoal = business.getCurrentGoal()
    const goalProgress = business.getGoalProgress()
    
    this.setData({
      currentChild,
      currentGoal,
      goalProgress
    })
  },

  showAddGoalModal() {
    this.setData({
      showAddModal: true,
      newGoal: {
        name: '',
        points: 0,
        icon: '🎁'
      }
    })
  },

  hideAddGoalModal() {
    this.setData({ showAddModal: false })
  },

  onGoalNameInput(e) {
    this.setData({
      'newGoal.name': e.detail.value
    })
  },

  onGoalPointsInput(e) {
    this.setData({
      'newGoal.points': parseInt(e.detail.value) || 0
    })
  },

  onGoalIconInput(e) {
    this.setData({
      'newGoal.icon': e.detail.value
    })
  },

  saveGoal() {
    if (!this.data.newGoal.name || !this.data.newGoal.points <= 0) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      })
      return
    }

    business.setGoal(this.data.newGoal)
    this.hideAddGoalModal()
    this.loadData()
    wx.showToast({
      title: '目标设置成功！',
      icon: 'success'
    })
  },

  clearGoal() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除当前目标吗？',
      success: (res) => {
        if (res.confirm) {
          business.clearGoal()
          this.loadData()
          wx.showToast({
            title: '已清除',
            icon: 'success'
          })
        }
      }
    })
  }
})
