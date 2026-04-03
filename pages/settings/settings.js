const util = require('../../utils/util.js')

Page({
  data: {
    userInfo: {
      nickname: '宝贝',
      avatar: null
    }
  },

  onLoad() {
    this.loadUserInfo()
  },

  onShow() {
    this.loadUserInfo()
  },

  loadUserInfo() {
    const userInfo = util.getUserInfoFromStorage()
    this.setData({
      userInfo: userInfo
    })
  },

  chooseAvatar() {
    const that = this
    wx.showActionSheet({
      itemList: ['选择图片', '拍照'],
      success(res) {
        const sourceType = []
        if (res.tapIndex === 0) {
          sourceType.push('album')
        } else if (res.tapIndex === 1) {
          sourceType.push('camera')
        }
        wx.chooseImage({
          count: 1,
          sizeType: ['compressed'],
          sourceType: sourceType,
          success(res) {
            const tempFilePath = res.tempFilePaths[0]
            that.uploadAvatar(tempFilePath)
          }
        })
      }
    })
  },

  uploadAvatar(filePath) {
    const userInfo = util.updateUserAvatar(filePath)
    this.setData({
      userInfo: userInfo
    })
    util.showToast('头像更新成功', 'success')
  },

  editNickname() {
    const that = this
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入新昵称',
      content: this.data.userInfo.nickname,
      success(res) {
        if (res.confirm && res.content) {
          that.updateNickname(res.content.trim())
        }
      }
    })
  },

  updateNickname(nickname) {
    const userInfo = util.updateUserNickname(nickname)
    this.setData({
      userInfo: userInfo
    })
    util.showToast('昵称修改成功', 'success')
  },

  resetData() {
    const that = this
    wx.showModal({
      title: '确认重置',
      content: '确定要清空所有数据重新开始吗？此操作不可恢复！',
      confirmColor: '#FF4D4F',
      success(res) {
        if (res.confirm) {
          const success = util.resetAllData()
          if (success) {
            util.showToast('数据重置成功', 'success')
            setTimeout(() => {
              wx.reLaunch({
                url: '/pages/home/home'
              })
            }, 1500)
          } else {
            util.showToast('数据重置失败')
          }
        }
      }
    })
  }
})
