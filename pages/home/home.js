const util = require('../../utils/util.js')
const app = getApp()

Page({
  data: {
    nickname: '宝贝',
    currentDate: '',
    totalPoints: 0,
    todayHabits: [],
    checkingId: null
  },

  onLoad() {
    this.initPage()
  },

  onShow() {
    this.loadNickname()
    this.loadTodayHabits()
    this.loadTotalPoints()
  },

  loadNickname() {
    const userInfo = util.getUserInfoFromStorage()
    this.setData({
      nickname: userInfo.nickname || '宝贝'
    })
  },

  initPage() {
    const now = new Date()
    const dateStr = util.formatDate(now)
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const weekDay = weekDays[now.getDay()]
    this.setData({
      currentDate: `${dateStr} ${weekDay}`
    })
    this.loadTodayHabits()
    this.loadTotalPoints()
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

  loadTodayHabits() {
    let habits = this.getHabitsFromStorage()
    if (habits.length === 0) {
      habits = [
        { id: 1, name: '早起刷牙', icon: '🪥', points: 5, createdAt: new Date().toISOString() },
        { id: 2, name: '整理玩具', icon: '🧸', points: 3, createdAt: new Date().toISOString() },
        { id: 3, name: '阅读15分钟', icon: '📚', points: 8, createdAt: new Date().toISOString() },
        { id: 4, name: '按时睡觉', icon: '🌙', points: 10, createdAt: new Date().toISOString() }
      ]
      try {
        wx.setStorageSync('habits', habits)
      } catch (e) {
        console.error('保存习惯数据失败', e)
      }
    }
    
    const todayHabits = habits.map(habit => ({
      ...habit,
      checked: util.isTodayChecked(habit.id)
    }))
    
    this.setData({
      todayHabits: todayHabits
    })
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

  toggleCheck(e) {
    const id = e.currentTarget.dataset.id
    const habit = this.data.todayHabits.find(h => h.id === id)
    
    if (!habit) return
    
    this.setData({
      checkingId: id
    })
    
    setTimeout(() => {
      this.setData({
        checkingId: null
      })
    }, 500)
    
    const habits = this.data.todayHabits.map(item => {
      if (item.id === id) {
        const newChecked = !item.checked
        if (newChecked) {
          util.addCheckRecord(id, item.points)
          util.addPointsRecord('earn', item.points, `完成习惯：${item.name}`, id)
          util.showToast(`获得${item.points}积分！`, 'success')
        } else {
          util.removeCheckRecord(id)
          util.addPointsRecord('spend', item.points, `取消习惯：${item.name}`, id)
        }
        return { ...item, checked: newChecked }
      }
      return item
    })
    
    this.setData({
      todayHabits: habits
    })
    
    this.loadTotalPoints()
  },

  goToHabit() {
    wx.switchTab({
      url: '/pages/habit/habit'
    })
  },

  goToExchange() {
    wx.switchTab({
      url: '/pages/exchange/exchange'
    })
  }
})
