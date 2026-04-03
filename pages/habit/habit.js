const util = require('../../utils/util.js')

Page({
  data: {
    habits: [],
    todayCompleted: 0
  },

  onLoad() {
    this.loadHabits()
  },

  onShow() {
    this.loadHabits()
  },

  getHabitsFromStorage() {
    try {
      const habits = wx.getStorageSync('habits')
      if (habits) {
        return habits
      }
    } catch (e) {
      console.error('读取习惯数据失败', e)
    }
    return []
  },

  saveHabitsToStorage(habits) {
    try {
      wx.setStorageSync('habits', habits)
    } catch (e) {
      console.error('保存习惯数据失败', e)
    }
  },

  loadHabits() {
    let habits = this.getHabitsFromStorage()
    if (habits.length === 0) {
      habits = [
        { id: 1, name: '早起刷牙', icon: '🪥', points: 5, streak: 3, createdAt: new Date().toISOString() },
        { id: 2, name: '整理玩具', icon: '🧸', points: 3, streak: 1, createdAt: new Date().toISOString() },
        { id: 3, name: '阅读15分钟', icon: '📚', points: 8, streak: 7, createdAt: new Date().toISOString() },
        { id: 4, name: '按时睡觉', icon: '🌙', points: 10, streak: 0, createdAt: new Date().toISOString() }
      ]
      this.saveHabitsToStorage(habits)
    }
    this.setData({
      habits: habits
    })
    this.calcTodayCompleted()
  },

  calcTodayCompleted() {
    const todayCompleted = this.data.habits.filter(h => util.isTodayChecked(h.id)).length
    this.setData({
      todayCompleted: todayCompleted
    })
  },

  addHabit() {
    wx.navigateTo({
      url: '/pages/habit-edit/habit-edit'
    })
  },

  editHabit(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/habit-edit/habit-edit?id=${id}`
    })
  },

  deleteHabit(e) {
    const id = e.currentTarget.dataset.id
    const that = this
    wx.showModal({
      title: '删除习惯',
      content: '确定要删除这个习惯吗？',
      confirmText: '删除',
      confirmColor: '#FF6B6B',
      success(res) {
        if (res.confirm) {
          let habits = that.data.habits.filter(h => h.id !== id)
          that.setData({
            habits: habits
          })
          that.saveHabitsToStorage(habits)
          that.calcTodayCompleted()
          util.showToast('删除成功')
        }
      }
    })
  }
})
