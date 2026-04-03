const util = require('../../utils/util.js')
const app = getApp()

Page({
  data: {
    itemId: null,
    name: '',
    icon: '🎁',
    points: 10,
    iconOptions: ['🎁', '📺', '🎮', '🌳', '🍔', '📖', '🎯', '🎨', '🏀', '🎪', '🎭', '🎢', '🎡', '🏖️', '🎬', '🎤', '🎧', '📱', '💻', '🖌️']
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        itemId: Number(options.id)
      })
      this.loadExchangeItem()
    }
  },

  loadExchangeItem() {
    const items = util.getExchangeItemsFromStorage()
    const item = items.find(i => Number(i.id) === Number(this.data.itemId))
    if (item) {
      this.setData({
        name: item.name,
        icon: item.icon,
        points: item.points
      })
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
    const icon = e.currentTarget.dataset.icon
    this.setData({
      icon: icon
    })
  },

  saveItem() {
    if (!this.data.name.trim()) {
      util.showToast('请输入物品名称')
      return
    }
    const points = parseInt(this.data.points)
    if (!points || points < 1) {
      util.showToast('所需积分不能少于1')
      return
    }

    if (this.data.itemId) {
      util.updateExchangeItem(this.data.itemId, this.data.name.trim(), this.data.icon, this.data.points)
      util.showToast('修改成功！', 'success')
    } else {
      util.addExchangeItem(this.data.name.trim(), this.data.icon, this.data.points)
      util.showToast('创建成功！', 'success')
    }

    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  },

  deleteItem() {
    if (!this.data.itemId) return

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个兑换物品吗？',
      success: (res) => {
        if (res.confirm) {
          util.deleteExchangeItem(this.data.itemId)
          util.showToast('删除成功！', 'success')
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        }
      }
    })
  }
})
