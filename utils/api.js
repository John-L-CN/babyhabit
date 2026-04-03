const API_BASE_URL = 'https://br.niuj.de5.net:18443';

function getAuthToken() {
  try {
    return wx.getStorageSync('authToken') || null
  } catch (e) {
    return null
  }
}

function request(url, method = 'GET', data = null, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('请求超时'));
    }, timeout);
    
    const token = getAuthToken()
    const header = {
      'content-type': 'application/json'
    }
    
    if (token) {
      header['Authorization'] = `Bearer ${token}`
    }
    
    wx.request({
      url: `${API_BASE_URL}${url}`,
      method: method,
      data: data,
      timeout: timeout,
      header: header,
      success: (res) => {
        clearTimeout(timer);
        if (res.statusCode === 200) {
          resolve(res.data);
        } else if (res.statusCode === 401) {
          const app = getApp()
          if (app && app.login) {
            app.login().then(() => {
              const newToken = getAuthToken()
              if (newToken) {
                wx.request({
                  url: `${API_BASE_URL}${url}`,
                  method: method,
                  data: data,
                  timeout: timeout,
                  header: {
                    'content-type': 'application/json',
                    'Authorization': `Bearer ${newToken}`
                  },
                  success: (retryRes) => {
                    if (retryRes.statusCode === 200) {
                      resolve(retryRes.data);
                    } else {
                      reject(new Error(`请求失败: ${retryRes.statusCode}`));
                    }
                  },
                  fail: (err) => {
                    reject(err);
                  }
                });
              } else {
                reject(new Error('认证失败，请重新登录'));
              }
            })
          } else {
            reject(new Error('认证失败，请重新登录'));
          }
        } else {
          reject(new Error(`请求失败: ${res.statusCode}`));
        }
      },
      fail: (err) => {
        clearTimeout(timer);
        reject(err);
      }
    });
  });
}

const api = {
  health: () => request('/api/health'),
  
  auth: {
    wechatLogin: (code) => request('/api/auth/wechat', 'POST', { code })
  },
  
  habits: {
    list: () => request('/api/habits'),
    create: (data) => request('/api/habits', 'POST', data),
    update: (id, data) => request(`/api/habits/${id}`, 'PUT', data),
    delete: (id) => request(`/api/habits/${id}`, 'DELETE')
  },
  
  checkRecords: {
    list: () => request('/api/check-records'),
    create: (data) => request('/api/check-records', 'POST', data),
    delete: (id) => request(`/api/check-records/${id}`, 'DELETE')
  },
  
  pointsRecords: {
    list: () => request('/api/points-records'),
    create: (data) => request('/api/points-records', 'POST', data)
  },
  
  exchangeItems: {
    list: () => request('/api/exchange-items'),
    create: (data) => request('/api/exchange-items', 'POST', data),
    update: (id, data) => request(`/api/exchange-items/${id}`, 'PUT', data),
    delete: (id) => request(`/api/exchange-items/${id}`, 'DELETE')
  },
  
  exchangeRecords: {
    list: () => request('/api/exchange-records'),
    create: (data) => request('/api/exchange-records', 'POST', data),
    update: (id, data) => request(`/api/exchange-records/${id}`, 'PUT', data)
  },
  
  userInfo: {
    get: () => request('/api/user-info'),
    update: (data) => request('/api/user-info', 'PUT', data)
  }
};

module.exports = api;
