const storage = require('../../utils/storage.js')
const app = getApp()

Page({
  data: {
    children: [],
    currentChildId: null,
    showAddDialog: false,
    newChildName: '',
    newChildAvatar: '',
    editingChild: null,
    editingName: '',
    editingAvatar: '',
    showAvatarGrid: '',
    defaultAvatars: [
      '👶', '👦', '👧', '🧒', 
      '🐻', '🐰', '🐱', '🐶',
      '🦊', '🐼', '🐨', '🐯',
      '🦁', '🐮', '🐷', '🐸',
      '🌟', '⭐', '🌙', '☀️',
      '🌸', '🌺', '🌻', '🌹'
    ],
    showGuide: false
  },

  onLoad() {
    if (!storage.isChildrenGuideShown()) {
      this.setData({ showGuide: true })
      storage.setChildrenGuideShown(true)
    }
    this.loadData()
  },

  closeGuide() {
    this.setData({ showGuide: false })
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const children = storage.getChildren()
    const currentChildId = storage.getCurrentChildId()
    this.setData({
      children,
      currentChildId
    })
  },

  showAddChildDialog() {
    this.setData({
      showAddDialog: true,
      newChildName: '',
      newChildAvatar: '',
      showAvatarGrid: ''
    })
  },

  hideAddChildDialog() {
    this.setData({
      showAddDialog: false,
      newChildName: '',
      newChildAvatar: '',
      showAvatarGrid: ''
    })
  },

  onNewChildNameInput(e) {
    this.setData({
      newChildName: e.detail.value
    })
  },

  addChild() {
    const name = this.data.newChildName.trim()
    if (!name) {
      wx.showToast({
        title: '请输入孩子名字',
        icon: 'none'
      })
      return
    }
    
    storage.addChild(name, this.data.newChildAvatar || null)
    wx.showToast({
      title: '添加成功',
      icon: 'success'
    })
    this.hideAddChildDialog()
    this.loadData()
  },

  chooseAvatar(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      showAvatarGrid: this.data.showAvatarGrid === type ? '' : type
    })
  },

  selectAvatar(e) {
    const avatar = e.currentTarget.dataset.avatar
    const type = e.currentTarget.dataset.type
    if (type === 'add') {
      this.setData({
        newChildAvatar: avatar
      })
    } else {
      this.setData({
        editingAvatar: avatar
      })
    }
  },

  uploadAvatar(e) {
    const type = e.currentTarget.dataset.type
    const that = this
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success(res) {
        const tempFilePath = res.tempFiles[0].tempFilePath
        wx.showToast({
          title: '头像上传成功',
          icon: 'success'
        })
        if (type === 'add') {
          that.setData({
            newChildAvatar: tempFilePath
          })
        } else {
          that.setData({
            editingAvatar: tempFilePath
          })
        }
      },
      fail() {
        wx.showToast({
          title: '取消选择',
          icon: 'none'
        })
      }
    })
  },

  selectChild(e) {
    const childId = e.currentTarget.dataset.id
    storage.setCurrentChildId(childId)
    storage.ensureChildDataInitialized(childId)
    app.refreshTotalPoints()
    this.loadData()
    
    wx.showToast({
      title: '已切换',
      icon: 'success'
    })
    
    setTimeout(() => {
      wx.switchTab({
        url: '/pages/home/home'
      })
    }, 500)
  },

  showEditDialog(e) {
    const child = e.currentTarget.dataset.child
    this.setData({
      editingChild: child,
      editingName: child.name,
      editingAvatar: child.avatar || '',
      showAvatarGrid: ''
    })
  },

  hideEditDialog() {
    this.setData({
      editingChild: null,
      editingName: '',
      editingAvatar: '',
      showAvatarGrid: ''
    })
  },

  onEditingNameInput(e) {
    this.setData({
      editingName: e.detail.value
    })
  },

  updateChild() {
    const name = this.data.editingName.trim()
    if (!name) {
      wx.showToast({
        title: '请输入孩子名字',
        icon: 'none'
      })
      return
    }
    
    storage.updateChild(
      this.data.editingChild.id, 
      name, 
      this.data.editingAvatar || this.data.editingChild.avatar
    )
    wx.showToast({
      title: '修改成功',
      icon: 'success'
    })
    this.hideEditDialog()
    this.loadData()
  },

  deleteChild(e) {
    const child = e.currentTarget.dataset.child
    const children = storage.getChildren()
    
    if (children.length <= 1) {
      wx.showToast({
        title: '至少保留一个孩子',
        icon: 'none'
      })
      return
    }
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除"${child.name}"吗？`,
      success: (res) => {
        if (res.confirm) {
          storage.deleteChild(child.id)
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          })
          this.loadData()
        }
      }
    })
  }
})
