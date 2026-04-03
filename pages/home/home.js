const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')
const app = getApp()

Page({
  data: {
    currentChild: null,
    children: [],
    currentDate: '',
    totalPoints: 0,
    todayHabits: [],
    goalProgress: null
  },

  onLoad() {
    this.initPage()
  },

  onShow() {
    this.loadData()
  },

  initPage() {
    const now = new Date()
    const dateStr = storage.formatDate(now)
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const weekDay = weekDays[now.getDay()]
    this.setData({
      currentDate: `${dateStr} ${weekDay}`
    })
    this.loadData()
  },

  loadData() {
    const currentChild = app.getCurrentChild()
    const children = storage.getChildren()
    const totalPoints = business.getTotalPoints()
    
    const ctx = business.getCurrentChildContext()
    let habits = []
    if (ctx) {
      // 确保习惯数据已初始化
      storage.ensureChildDataInitialized(ctx.childId)
      habits = ctx.getData('habits', [])
    }
    
    const todayHabits = habits.map(habit => ({
      ...habit,
      isChecked: business.isTodayChecked(habit.id)
    }))
    
    const currentGoal = business.getCurrentGoal()
    let goalProgress = null
    if (currentGoal) {
      const progress = business.getGoalProgress()
      goalProgress = {
        ...currentGoal,
        currentPoints: progress.currentPoints,
        targetPoints: progress.targetPoints,
        percentage: progress.percentage
      }
    }
    
    app.globalData.totalPoints = totalPoints
    this.setData({
      currentChild,
      children,
      totalPoints,
      todayHabits,
      goalProgress
    })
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
          this.loadData()
          wx.showToast({
            title: `已切换到${selectedChild.name}`,
            icon: 'success'
          })
        }
      }
    })
  },

  toggleCheck(e) {
    const habit = e.currentTarget.dataset.habit
    const isChecked = business.isTodayChecked(habit.id)
    
    if (isChecked) {
      business.removeCheckRecord(habit.id)
      wx.showToast({
        title: '已取消打卡',
        icon: 'none'
      })
    } else {
      business.addCheckRecord(habit.id, habit.points)
      wx.showToast({
        title: `+${habit.points} 积分`,
        icon: 'success'
      })
    }
    
    app.refreshTotalPoints()
    this.loadData()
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
  },

  goToWishlist() {
    wx.navigateTo({
      url: '/pages/wishlist/wishlist'
    })
  }
})
