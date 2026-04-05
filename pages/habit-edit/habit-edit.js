const storage = require('../../utils/storage.js')
const business = require('../../utils/business.js')

const iconOptions = [
  '🪥', '🧸', '📚', '🌙', '☀️', '🏃', '🎨', 
  '🎵', '✏️', '🍎', '🥛', '💤', '🧼', '👕',
  '📖', '🎯', '🏆', '🌟', '🌈', '🚀', '🎁',
  '🎪', '🎠', '🎡', '🦁', '🐶', '🐱', '🐰'
]

Page({
  data: {
    habitId: null,
    name: '',
    icon: '🪥',
    points: 5,
    category: 'basic',
    iconOptions: iconOptions,
    showGuide: false
  },

  onLoad(options) {
    if (options.id) {
      const id = options.id
      const ctx = business.getCurrentChildContext()
      if (ctx) {
        const habits = ctx.getData('habits', [])
        const habit = habits.find(h => h.id === id)
        if (habit) {
          this.setData({
            habitId: id,
            name: habit.name,
            icon: habit.icon,
            points: habit.points,
            category: habit.category || 'basic'
          })
        }
      }
    } else {
      if (!storage.isHabitGuideShown()) {
        this.setData({ showGuide: true })
        storage.setHabitGuideShown(true)
      }
    }
  },

  closeGuide() {
    this.setData({ showGuide: false })
  },

  onNameInput(e) {
    this.setData({
      name: e.detail.value
    })
  },

  onPointsInput(e) {
    const value = e.detail.value
    if (value === '') {
      this.setData({ points: '' })
    } else {
      const points = parseInt(value)
      if (!isNaN(points)) {
        this.setData({ points: points })
      }
    }
  },

  onCategoryChange(e) {
    this.setData({
      category: e.detail.value
    })
  },

  onIconSelect(e) {
    const index = e.currentTarget.dataset.index
    this.setData({
      icon: this.data.iconOptions[index]
    })
  },

  onPresetTap(e) {
    const points = parseInt(e.currentTarget.dataset.points)
    this.setData({ points: points })
  },

  saveHabit() {
    if (!this.data.name.trim()) {
      wx.showToast({
        title: '请输入习惯名称',
        icon: 'none'
      })
      return
    }
    const points = parseInt(this.data.points)
    if (!points || points < 1) {
      wx.showToast({
        title: '积分值至少为1',
        icon: 'none'
      })
      return
    }

    const ctx = business.getCurrentChildContext()
    if (!ctx) {
      wx.showToast({
        title: '请先选择孩子',
        icon: 'none'
      })
      return
    }

    let habits = ctx.getData('habits', [])
    
    if (this.data.habitId) {
      const index = habits.findIndex(h => h.id === this.data.habitId)
      if (index !== -1) {
        habits[index] = {
          ...habits[index],
          name: this.data.name,
          icon: this.data.icon,
          points: this.data.points,
          category: this.data.category,
          updatedAt: new Date().toISOString()
        }
        wx.showToast({
          title: '修改成功',
          icon: 'success'
        })
      }
    } else {
      const newId = `habit_${Date.now()}`
      habits.push({
        id: newId,
        name: this.data.name,
        icon: this.data.icon,
        points: this.data.points,
        category: this.data.category,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      wx.showToast({
        title: '创建成功',
        icon: 'success'
      })
    }

    ctx.setData('habits', habits)
    wx.navigateBack()
  },

  deleteHabit() {
    if (!this.data.habitId) return

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个习惯吗？',
      success: (res) => {
        if (res.confirm) {
          const ctx = business.getCurrentChildContext()
          if (ctx) {
            let habits = ctx.getData('habits', [])
            habits = habits.filter(h => h.id !== this.data.habitId)
            ctx.setData('habits', habits)
          }
          wx.showToast({
            title: '删除成功！',
            icon: 'success'
          })
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        }
      }
    })
  },

  cancel() {
    wx.navigateBack()
  }
})
