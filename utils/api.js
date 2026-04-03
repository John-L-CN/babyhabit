const api = {
  health: () => Promise.resolve({ success: true }),
  
  auth: {
    wechatLogin: () => Promise.resolve({ success: false, message: '单机模式不支持微信登录' })
  },
  
  habits: {
    list: () => Promise.resolve({ success: true, data: [] }),
    create: () => Promise.resolve({ success: true }),
    update: () => Promise.resolve({ success: true }),
    delete: () => Promise.resolve({ success: true })
  },
  
  checkRecords: {
    list: () => Promise.resolve({ success: true, data: [] }),
    create: () => Promise.resolve({ success: true }),
    delete: () => Promise.resolve({ success: true })
  },
  
  pointsRecords: {
    list: () => Promise.resolve({ success: true, data: [] }),
    create: () => Promise.resolve({ success: true })
  },
  
  exchangeItems: {
    list: () => Promise.resolve({ success: true, data: [] }),
    create: () => Promise.resolve({ success: true }),
    update: () => Promise.resolve({ success: true }),
    delete: () => Promise.resolve({ success: true })
  },
  
  exchangeRecords: {
    list: () => Promise.resolve({ success: true, data: [] }),
    create: () => Promise.resolve({ success: true }),
    update: () => Promise.resolve({ success: true })
  },
  
  userInfo: {
    get: () => Promise.resolve({ success: true, data: {} }),
    update: () => Promise.resolve({ success: true })
  }
};

module.exports = api;
