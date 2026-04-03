const util = require('../../utils/util.js')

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
    iconOptions: iconOptions
  },

  onLoad(options) {
    if (options.id) {
      const id = parseInt(options.id)
      const habits = this.getHabitsFromStorage()
      const habit = habits.find(h => h.id === id)
      if (habit) {
        this.setData({
          habitId: id,
          name: habit.name,
          icon: habit.icon,
          points: habit.points
        })
      }
    }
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
      util.showToast('请输入习惯名称')
      return
    }
    const points = parseInt(this.data.points)
    if (!points || points < 1) {
      util.showToast('积分值至少为1')
      return
    }

    let habits = this.getHabitsFromStorage()
    
    if (this.data.habitId) {
      const index = habits.findIndex(h => h.id === this.data.habitId)
      if (index !== -1) {
        habits[index] = {
          ...habits[index],
          name: this.data.name,
          icon: this.data.icon,
          points: this.data.points
        }
        util.showToast('修改成功')
      }
    } else {
      const newId = habits.length > 0 ? Math.max(...habits.map(h => h.id)) + 1 : 1
      habits.push({
        id: newId,
        name: this.data.name,
        icon: this.data.icon,
        points: this.data.points,
        streak: 0,
        createdAt: new Date().toISOString()
      })
      util.showToast('创建成功')
    }

    this.saveHabitsToStorage(habits)
    wx.navigateBack()
  },

  cancel() {
    wx.navigateBack()
  }
})
