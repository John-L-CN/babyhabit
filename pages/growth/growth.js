const util = require('../../utils/util.js')
const app = getApp()

Page({
  data: {
    totalCheckCount: 0,
    todayCheckCount: 0,
    currentStreak: 0,
    totalPoints: 0,
    calendarYear: 0,
    calendarMonth: 0,
    calendarData: [],
    weekDays: ['日', '一', '二', '三', '四', '五', '六'],
    badges: [
      { id: 1, name: '初来乍到', icon: '🌟', desc: '完成第一次打卡', unlocked: false },
      { id: 2, name: '坚持不懈', icon: '💪', desc: '连续打卡7天', unlocked: false },
      { id: 3, name: '积分达人', icon: '💰', desc: '累计获得100积分', unlocked: false },
      { id: 4, name: '习惯大师', icon: '🏆', desc: '连续打卡30天', unlocked: false }
    ]
  },

  onLoad() {
    try {
      this.initCalendar()
      this.loadStats()
    } catch (e) {
      console.error('growth onLoad error:', e)
    }
  },

  onShow() {
    try {
      this.loadStats()
    } catch (e) {
      console.error('growth onShow error:', e)
    }
  },

  initCalendar() {
    try {
      const now = new Date()
      const year = now.getFullYear()
      const month = now.getMonth() + 1
      this.setData({
        calendarYear: year,
        calendarMonth: month
      })
      this.updateCalendar()
    } catch (e) {
      console.error('initCalendar error:', e)
    }
  },

  updateCalendar() {
    try {
      const calendarData = util.getCalendarData(this.data.calendarYear, this.data.calendarMonth)
      this.setData({ calendarData })
    } catch (e) {
      console.error('updateCalendar error:', e)
      this.setData({ calendarData: [] })
    }
  },

  loadStats() {
    try {
      const totalCheckCount = util.getTotalCheckCount()
      const todayCheckCount = util.getTodayCheckCount()
      const currentStreak = util.getCurrentStreak()
      const totalPoints = util.getTotalPoints()
      
      this.setData({
        totalCheckCount,
        todayCheckCount,
        currentStreak,
        totalPoints
      })
      
      this.updateBadges(totalCheckCount, currentStreak, totalPoints)
    } catch (e) {
      console.error('loadStats error:', e)
    }
  },

  updateBadges(totalCheckCount, currentStreak, totalPoints) {
    const badges = this.data.badges.map(badge => {
      let unlocked = false
      switch (badge.id) {
        case 1:
          unlocked = totalCheckCount >= 1
          break
        case 2:
          unlocked = currentStreak >= 7
          break
        case 3:
          unlocked = totalPoints >= 100
          break
        case 4:
          unlocked = currentStreak >= 30
          break
      }
      return { ...badge, unlocked }
    })
    this.setData({ badges })
  },

  prevMonth() {
    let { calendarYear, calendarMonth } = this.data
    calendarMonth--
    if (calendarMonth < 1) {
      calendarMonth = 12
      calendarYear--
    }
    this.setData({ calendarYear, calendarMonth })
    this.updateCalendar()
  },

  nextMonth() {
    let { calendarYear, calendarMonth } = this.data
    calendarMonth++
    if (calendarMonth > 12) {
      calendarMonth = 1
      calendarYear++
    }
    this.setData({ calendarYear, calendarMonth })
    this.updateCalendar()
  }
})
