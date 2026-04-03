const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')
const app = getApp()

Page({
  data: {
    habits: [],
    todayCompleted: 0,
    currentChild: null,
    children: []
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const ctx = business.getCurrentChildContext()
    if (!ctx) return
    
    let habits = ctx.getData('habits', [])
    
    // 确保习惯数据已初始化（由 storage.js 处理）
    storage.ensureChildDataInitialized(ctx.childId)
    
    // 重新获取最新数据
    habits = ctx.getData('habits', [])
    
    habits = habits.map(h => ({
      ...h,
      isChecked: business.isTodayChecked(h.id),
      streak: business.getHabitStreak(h.id)
    }))
    
    this.setData({ habits })
    
    const currentChild = app.getCurrentChild()
    const children = storage.getChildren()
    this.setData({ currentChild, children })
    this.calcTodayCompleted()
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

  calcTodayCompleted() {
    const todayCompleted = this.data.habits.filter(h => business.isTodayChecked(h.id)).length
    this.setData({
      todayCompleted: todayCompleted
    })
  },

  toggleHabit(e) {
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

  isHabitChecked(habitId) {
    return business.isTodayChecked(habitId)
  },

  goToAddHabit() {
    wx.navigateTo({
      url: '/pages/habit-edit/habit-edit'
    })
  },

  goToEditHabit(e) {
    const habit = e.currentTarget.dataset.habit
    wx.navigateTo({
      url: `/pages/habit-edit/habit-edit?id=${habit.id}`
    })
  },

  deleteHabit(e) {
    const habit = e.currentTarget.dataset.habit
    wx.showModal({
      title: '确认删除',
      content: `确定要删除「${habit.name}」这个习惯吗？`,
      success: (res) => {
        if (res.confirm) {
          const ctx = business.getCurrentChildContext()
          if (ctx) {
            let habits = ctx.getData('habits', [])
            habits = habits.filter(h => h.id !== habit.id)
            ctx.setData('habits', habits)
          }
          wx.showToast({
            title: '删除成功！',
            icon: 'success'
          })
          this.loadData()
        }
      }
    })
  },

  stopPropagation() {
  }
})
