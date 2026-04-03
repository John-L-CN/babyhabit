const api = require('./api.js');

let isOnline = true;
let syncQueue = [];
let syncTimer = null;

function checkNetwork() {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      if (isOnline) {
        console.log('网络检查超时，切换到离线模式');
      }
      isOnline = false;
      resolve(false);
    }, 3000);
    
    api.health()
      .then(() => {
        clearTimeout(timeout);
        if (!isOnline) {
          console.log('网络已恢复，开始同步队列中的数据');
          isOnline = true;
          processSyncQueue();
        } else {
          isOnline = true;
        }
        resolve(true);
      })
      .catch(() => {
        clearTimeout(timeout);
        if (isOnline) {
          console.log('网络不可用，切换到离线模式');
        }
        isOnline = false;
        resolve(false);
      });
  });
}

function isLoggedIn() {
  try {
    const app = getApp()
    return app && app.globalData && app.globalData.isLoggedIn
  } catch (e) {
    return false
  }
}

function addToSyncQueue(action, data) {
  syncQueue.push({
    action: action,
    data: data,
    timestamp: Date.now()
  });
  
  if (isOnline && isLoggedIn()) {
    processSyncQueue();
  }
}

async function processSyncQueue() {
  if (syncQueue.length === 0) return;
  if (!isLoggedIn()) {
    console.log('用户未登录，跳过同步队列处理');
    return;
  }
  
  const queue = [...syncQueue];
  syncQueue = [];
  
  for (const item of queue) {
    try {
      await item.action(item.data);
    } catch (e) {
      console.error('同步队列项失败', e);
      syncQueue.push(item);
    }
  }
}

async function syncData(localData, serverData, keyField = 'id') {
  const localMap = new Map(localData.map(item => [item[keyField], item]));
  const serverMap = new Map(serverData.map(item => [item[keyField], item]));
  
  const merged = [];
  const allIds = new Set([...localMap.keys(), ...serverMap.keys()]);
  
  for (const id of allIds) {
    const localItem = localMap.get(id);
    const serverItem = serverMap.get(id);
    
    if (!localItem) {
      merged.push(serverItem);
    } else if (!serverItem) {
      merged.push(localItem);
    } else {
      const localTime = new Date(localItem.updatedAt || localItem.createdAt || 0);
      const serverTime = new Date(serverItem.updatedAt || serverItem.createdAt || 0);
      merged.push(localTime > serverTime ? localItem : serverItem);
    }
  }
  
  return merged;
}

async function syncHabits() {
  if (!isOnline || !isLoggedIn()) return;
  
  try {
    const localHabits = wx.getStorageSync('habits') || [];
    const serverRes = await api.habits.list();
    
    if (serverRes.success) {
      const merged = await syncData(localHabits, serverRes.data);
      wx.setStorageSync('habits', merged);
      
      for (const habit of merged) {
        if (!serverRes.data.find(h => h.id === habit.id)) {
          await api.habits.create(habit);
        }
      }
    }
  } catch (e) {
    console.error('同步习惯失败', e);
  }
}

async function syncCheckRecords() {
  if (!isOnline || !isLoggedIn()) return;
  
  try {
    const localRecords = wx.getStorageSync('checkRecords') || [];
    const serverRes = await api.checkRecords.list();
    
    if (serverRes.success) {
      const merged = await syncData(localRecords, serverRes.data);
      wx.setStorageSync('checkRecords', merged);
      
      for (const record of merged) {
        if (!serverRes.data.find(r => r.id === record.id)) {
          await api.checkRecords.create(record);
        }
      }
    }
  } catch (e) {
    console.error('同步打卡记录失败', e);
  }
}

async function syncPointsRecords() {
  if (!isOnline || !isLoggedIn()) return;
  
  try {
    const localRecords = wx.getStorageSync('pointsRecords') || [];
    const serverRes = await api.pointsRecords.list();
    
    if (serverRes.success) {
      const merged = await syncData(localRecords, serverRes.data);
      wx.setStorageSync('pointsRecords', merged);
      
      for (const record of merged) {
        if (!serverRes.data.find(r => r.id === record.id)) {
          await api.pointsRecords.create(record);
        }
      }
    }
  } catch (e) {
    console.error('同步积分记录失败', e);
  }
}

async function syncExchangeItems() {
  if (!isOnline || !isLoggedIn()) return;
  
  try {
    const localItems = wx.getStorageSync('exchangeItems') || [];
    const serverRes = await api.exchangeItems.list();
    
    if (serverRes.success) {
      const merged = await syncData(localItems, serverRes.data);
      wx.setStorageSync('exchangeItems', merged);
      
      for (const item of merged) {
        if (!serverRes.data.find(i => i.id === item.id)) {
          await api.exchangeItems.create(item);
        }
      }
    }
  } catch (e) {
    console.error('同步兑换物品失败', e);
  }
}

async function syncExchangeRecords() {
  if (!isOnline || !isLoggedIn()) return;
  
  try {
    const localRecords = wx.getStorageSync('exchangeRecords') || [];
    const serverRes = await api.exchangeRecords.list();
    
    if (serverRes.success) {
      const merged = await syncData(localRecords, serverRes.data);
      wx.setStorageSync('exchangeRecords', merged);
      
      for (const record of merged) {
        if (!serverRes.data.find(r => r.id === record.id)) {
          await api.exchangeRecords.create(record);
        }
      }
    }
  } catch (e) {
    console.error('同步兑换记录失败', e);
  }
}

async function syncUserInfo() {
  if (!isOnline || !isLoggedIn()) return;
  
  try {
    const localInfo = wx.getStorageSync('userInfo') || { nickname: '宝贝', avatar: null };
    const serverRes = await api.userInfo.get();
    
    if (serverRes.success) {
      const localTime = new Date(localInfo.updatedAt || 0);
      const serverTime = new Date(serverRes.data.updatedAt || 0);
      
      const merged = localTime > serverTime ? localInfo : serverRes.data;
      wx.setStorageSync('userInfo', merged);
      
      if (localTime > serverTime) {
        await api.userInfo.update(merged);
      }
    }
  } catch (e) {
    console.error('同步用户信息失败', e);
  }
}

async function syncAll() {
  if (!isLoggedIn()) {
    console.log('用户未登录，跳过数据同步');
    return;
  }
  
  const online = await checkNetwork();
  if (!online) {
    console.log('离线模式，使用本地数据');
    return;
  }
  
  console.log('开始同步数据...');
  
  await Promise.all([
    syncHabits(),
    syncCheckRecords(),
    syncPointsRecords(),
    syncExchangeItems(),
    syncExchangeRecords(),
    syncUserInfo()
  ]);
  
  console.log('数据同步完成');
}

function startPeriodicSync(interval = 30000) {
  if (syncTimer) {
    clearInterval(syncTimer);
  }
  
  syncTimer = setInterval(async () => {
    if (!isLoggedIn()) {
      return;
    }
    
    await checkNetwork();
    if (isOnline) {
      await syncAll();
    }
  }, interval);
}

function stopPeriodicSync() {
  if (syncTimer) {
    clearInterval(syncTimer);
    syncTimer = null;
  }
}

module.exports = {
  checkNetwork,
  syncAll,
  syncHabits,
  syncCheckRecords,
  syncPointsRecords,
  syncExchangeItems,
  syncExchangeRecords,
  syncUserInfo,
  addToSyncQueue,
  startPeriodicSync,
  stopPeriodicSync,
  isOnline: () => isOnline,
  isLoggedIn
};
