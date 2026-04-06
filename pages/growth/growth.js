const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')
const app = getApp()

Page({
  data: {
    currentChild: null,
    children: [],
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
    this.initCalendar()
    this.loadStats()
  },

  onShow() {
    this.loadStats()
    this.updateCalendar()
  },

  initCalendar() {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1
    this.setData({
      calendarYear: year,
      calendarMonth: month
    })
    this.updateCalendar()
  },

  updateCalendar() {
    const ctx = business.getCurrentChildContext()
    if (!ctx) return
    
    const year = this.data.calendarYear
    const month = this.data.calendarMonth
    
    const firstDay = new Date(year, month - 1, 1)
    const lastDay = new Date(year, month, 0)
    const startWeekDay = firstDay.getDay()
    const totalDays = lastDay.getDate()
    
    const checkRecords = ctx.getData('checkRecords', [])
    const today = storage.formatDate(new Date())
    
    const calendarData = []
    for (let i = 0; i < startWeekDay; i++) {
      calendarData.push({ day: '', empty: true })
    }
    
    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`
      const dayRecords = checkRecords.filter(r => r.date === dateStr)
      const hasCheck = dayRecords.length > 0
      const isToday = dateStr === today
      
      calendarData.push({
        day,
        date: dateStr,
        hasCheck,
        isToday
      })
    }
    
    this.setData({ calendarData })
  },

  loadStats() {
    const currentChild = app.getCurrentChild()
    const children = storage.getChildren()
    const ctx = business.getCurrentChildContext()
    if (!ctx) {
      this.setData({ currentChild, children })
      return
    }
    
    const checkRecords = ctx.getData('checkRecords', [])
    const habits = ctx.getData('habits', [])
    
    const totalCheckCount = checkRecords.length
    const today = storage.formatDate(new Date())
    const todayCheckCount = checkRecords.filter(r => r.date === today).length
    const totalPoints = business.getTotalPoints()
    
    const currentStreak = this.calculateStreak(checkRecords)
    
    this.setData({
      currentChild,
      children,
      totalCheckCount,
      todayCheckCount,
      currentStreak,
      totalPoints
    })
    
    this.updateBadges(totalCheckCount, currentStreak, totalPoints)
  },

  showChildSelector() {
    const children = this.data.children
    if (children.length <= 1) {
      wx.showToast({
        title: '只有一个宝贝',
        icon: 'none'
      })
      return
    }

    const itemList = children.map(child => child.name)
    itemList.push('管理宝贝')

    wx.showActionSheet({
      itemList: itemList,
      success: (res) => {
        if (res.tapIndex === children.length) {
          wx.navigateTo({
            url: '/pages/children/children'
          })
        } else {
          const selectedChild = children[res.tapIndex]
          storage.setCurrentChildId(selectedChild.id)
          
          // 确保新宝贝的数据已初始化
          storage.ensureChildDataInitialized(selectedChild.id)
          
          app.refreshTotalPoints()
          this.loadStats()
          this.updateCalendar()
          wx.showToast({
            title: `已切换到${selectedChild.name}`,
            icon: 'success'
          })
        }
      }
    })
  },

  calculateStreak(checkRecords) {
    if (checkRecords.length === 0) return 0
    
    const dates = [...new Set(checkRecords.map(r => r.date))].sort().reverse()
    if (dates.length === 0) return 0
    
    let streak = 0
    let currentDate = new Date()
    currentDate.setHours(0, 0, 0, 0)
    
    for (let i = 0; i < dates.length; i++) {
      const checkDate = new Date(dates[i])
      checkDate.setHours(0, 0, 0, 0)
      
      const diffDays = Math.floor((currentDate - checkDate) / (1000 * 60 * 60 * 24))
      
      if (diffDays === i) {
        streak++
      } else {
        break
      }
    }
    
    return streak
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
