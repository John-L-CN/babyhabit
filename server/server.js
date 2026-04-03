require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const { readData, writeData } = require('./data-store');

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'babyhabit-secret-key-2024';
const WX_APPID = process.env.WX_APPID || 'wxc833ef90d2bff1f2';
const WX_SECRET = process.env.WX_SECRET || '';

const app = express();
app.use(cors());
app.use(bodyParser.json());

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ success: false, message: '未提供认证令牌' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: '令牌无效或已过期' });
    }
    req.user = user;
    next();
  });
}

app.post('/api/auth/wechat', async (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ success: false, message: '缺少微信登录code' });
    }
    
    const wxResponse = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
      params: {
        appid: WX_APPID,
        secret: WX_SECRET,
        js_code: code,
        grant_type: 'authorization_code'
      }
    });
    
    const { openid, session_key, errcode, errmsg } = wxResponse.data;
    
    if (errcode) {
      console.error('微信登录失败:', errcode, errmsg);
      return res.status(400).json({ 
        success: false, 
        message: '微信登录失败',
        error: errmsg 
      });
    }
    
    const users = readData('users', []);
    let user = users.find(u => u.openid === openid);
    
    if (!user) {
      user = {
        id: `user_${Date.now()}`,
        openid: openid,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      users.push(user);
      writeData('users', users);
    }
    
    const token = jwt.sign(
      { userId: user.id, openid: openid },
      JWT_SECRET,
      { expiresIn: '30d' }
    );
    
    res.json({
      success: true,
      data: {
        token: token,
        userId: user.id,
        expiresIn: 30 * 24 * 60 * 60 * 1000
      }
    });
    
  } catch (error) {
    console.error('微信登录错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '登录失败，请稍后重试' 
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '宝贝习惯养成后端服务运行中' });
});

function getUserDataPath(userId, dataType) {
  return `${userId}_${dataType}`;
}

function getDefaultHabits() {
  const now = new Date();
  return [
    {
      id: 'habit_brush_teeth',
      attendanceRequired: true,
      name: '自己刷牙',
      icon: '🦷',
      points: 4,
      category: 'basic',
      frequency: 'daily',
      maxPerDay: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'habit_tidy_toys',
      attendanceRequired: true,
      name: '整理玩具',
      icon: '🧸',
      points: 4,
      category: 'basic',
      frequency: 'daily',
      maxPerDay: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'habit_sleep_on_time',
      attendanceRequired: true,
      name: '按时睡觉',
      icon: '😴',
      points: 6,
      category: 'core',
      frequency: 'daily',
      maxPerDay: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'habit_learn_english',
      attendanceRequired: true,
      name: '学英语',
      icon: '📚',
      points: 6,
      category: 'core',
      frequency: 'daily',
      maxPerDay: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'habit_no_crying',
      attendanceRequired: false,
      name: '今日不哭',
      icon: '😊',
      points: 2,
      category: 'basic',
      frequency: 'daily',
      maxPerDay: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  ];
}

function getDefaultExchangeItems() {
  const now = new Date();
  return [
    {
      id: 'item_park',
      name: '去公园玩',
      icon: '🌳',
      points: 10,
      category: 'daily_entertainment',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '约10元成本。最便宜的消遣，鼓励户外活动。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_game_device',
      name: '玩1次娱乐设备',
      icon: '🎮',
      points: 20,
      category: 'daily_entertainment',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '约20元成本。碎片化娱乐。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_new_book',
      name: '买新绘本',
      icon: '📖',
      points: 30,
      category: 'weekend_activity',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '精神食粮，性价比故意设定得比"糖"高。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_amusement_park',
      name: '去游乐园',
      icon: '🎡',
      points: 40,
      category: 'weekend_activity',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '约40元成本。周末主要大活。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_watch_tv',
      name: '看电视 (30分钟)',
      icon: '📺',
      points: 45,
      category: 'daily_entertainment',
      purchaseLimit: { type: 'weekly', count: 2 },
      unlockRequirement: null,
      description: '价格极高！旨在大幅挤压看电视的时间。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_candy',
      name: '吃一颗糖',
      icon: '🍬',
      points: 30,
      category: 'luxury',
      purchaseLimit: { type: 'weekly', count: 1 },
      unlockRequirement: 'this_week_full_attendance',
      description: '需满足"本周打卡全勤"才可兑换。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_supermarket_snacks',
      name: '超市零食自由行',
      icon: '🛒',
      points: 80,
      category: 'luxury',
      purchaseLimit: { type: 'monthly', count: 2 },
      unlockRequirement: 'consecutive_two_weeks_full_attendance',
      description: '需满足"连续两周打卡全勤"才可兑换。顶级消费（约30元额度）。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_buffet',
      name: '吃自助餐',
      icon: '🍽️',
      points: 140,
      category: 'weekend_activity',
      purchaseLimit: null,
      unlockRequirement: null,
      isWishlistTarget: true,
      description: '约140元成本。需要每周省吃俭用，攒至少两周才能兑换。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_toy_20',
      name: '20元以内玩具',
      icon: '🎁',
      points: 20,
      category: 'toy',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '满足日常小惊喜。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_toy_50',
      name: '50元以内玩具',
      icon: '🎁',
      points: 50,
      category: 'toy',
      purchaseLimit: null,
      unlockRequirement: null,
      description: '需要当周稍微克制消费。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: 'item_toy_100',
      name: '100元以内大玩具',
      icon: '🎁',
      points: 100,
      category: 'toy',
      purchaseLimit: null,
      unlockRequirement: null,
      isWishlistTarget: true,
      description: '需要长期规划，建立"储蓄账户"。',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  ];
}

function isValidHabits(habits) {
  return Array.isArray(habits) && habits.length > 0 && habits.every(h =>
    h && h.id && h.name && h.icon && (h.points !== undefined && h.points !== null)
  );
}

function isValidExchangeItems(items) {
  return Array.isArray(items) && items.length > 0 && items.every(item =>
    item && item.id && item.name && item.icon && (item.points !== undefined && item.points !== null)
  );
}

function migrateOldUserData(userId, childId) {
  const oldDataTypes = ['habits', 'checkRecords', 'pointsRecords', 'exchangeItems', 'exchangeRecords', 'userInfo'];
  oldDataTypes.forEach(dataType => {
    const oldPath = `${userId}_${dataType}`;
    const newPath = `${userId}_${childId}_${dataType}`;
    const oldData = readData(oldPath, null);
    if (oldData !== null && !readData(newPath, null)) {
      writeData(newPath, oldData);
    }
  });
}

app.get('/api/habits', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  let habits = readData(getUserDataPath(userId, 'habits'), null);
  if (!isValidHabits(habits)) {
    habits = getDefaultHabits();
    writeData(getUserDataPath(userId, 'habits'), habits);
  }
  res.json({ success: true, data: habits });
});

app.post('/api/habits', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const habits = readData(getUserDataPath(userId, 'habits'), []);
  const newHabit = {
    ...req.body,
    id: req.body.id || `habit_${Date.now()}`,
    userId: userId,
    createdAt: req.body.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  habits.push(newHabit);
  writeData(getUserDataPath(userId, 'habits'), habits);
  res.json({ success: true, data: newHabit });
});

app.put('/api/habits/:id', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const habits = readData(getUserDataPath(userId, 'habits'), []);
  const index = habits.findIndex(h => h.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ success: false, message: '习惯不存在' });
  }
  
  habits[index] = {
    ...habits[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  writeData(getUserDataPath(userId, 'habits'), habits);
  res.json({ success: true, data: habits[index] });
});

app.delete('/api/habits/:id', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const habits = readData(getUserDataPath(userId, 'habits'), []);
  const filtered = habits.filter(h => h.id !== req.params.id);
  writeData(getUserDataPath(userId, 'habits'), filtered);
  res.json({ success: true, message: '删除成功' });
});

app.get('/api/check-records', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const records = readData(getUserDataPath(userId, 'checkRecords'), []);
  res.json({ success: true, data: records });
});

app.post('/api/check-records', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const records = readData(getUserDataPath(userId, 'checkRecords'), []);
  const newRecord = {
    ...req.body,
    id: req.body.id || `check_${Date.now()}`,
    userId: userId,
    createdAt: req.body.createdAt || new Date().toISOString()
  };
  records.push(newRecord);
  writeData(getUserDataPath(userId, 'checkRecords'), records);
  res.json({ success: true, data: newRecord });
});

app.delete('/api/check-records/:id', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const records = readData(getUserDataPath(userId, 'checkRecords'), []);
  const filtered = records.filter(r => r.id !== req.params.id);
  writeData(getUserDataPath(userId, 'checkRecords'), filtered);
  res.json({ success: true, message: '删除成功' });
});

app.get('/api/points-records', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const records = readData(getUserDataPath(userId, 'pointsRecords'), []);
  res.json({ success: true, data: records });
});

app.post('/api/points-records', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const records = readData(getUserDataPath(userId, 'pointsRecords'), []);
  const newRecord = {
    ...req.body,
    id: req.body.id || `points_${Date.now()}`,
    userId: userId,
    createdAt: req.body.createdAt || new Date().toISOString()
  };
  records.push(newRecord);
  writeData(getUserDataPath(userId, 'pointsRecords'), records);
  res.json({ success: true, data: newRecord });
});

app.get('/api/exchange-items', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  let items = readData(getUserDataPath(userId, 'exchangeItems'), null);
  if (!isValidExchangeItems(items)) {
    items = getDefaultExchangeItems();
    writeData(getUserDataPath(userId, 'exchangeItems'), items);
  }
  res.json({ success: true, data: items });
});

app.post('/api/exchange-items', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const items = readData(getUserDataPath(userId, 'exchangeItems'), []);
  const newItem = {
    ...req.body,
    id: req.body.id || `item_${Date.now()}`,
    userId: userId,
    createdAt: req.body.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  items.push(newItem);
  writeData(getUserDataPath(userId, 'exchangeItems'), items);
  res.json({ success: true, data: newItem });
});

app.put('/api/exchange-items/:id', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const items = readData(getUserDataPath(userId, 'exchangeItems'), []);
  const index = items.findIndex(i => i.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ success: false, message: '兑换物品不存在' });
  }
  
  items[index] = {
    ...items[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  writeData(getUserDataPath(userId, 'exchangeItems'), items);
  res.json({ success: true, data: items[index] });
});

app.delete('/api/exchange-items/:id', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const items = readData(getUserDataPath(userId, 'exchangeItems'), []);
  const filtered = items.filter(i => i.id !== req.params.id);
  writeData(getUserDataPath(userId, 'exchangeItems'), filtered);
  res.json({ success: true, message: '删除成功' });
});

app.get('/api/exchange-records', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const records = readData(getUserDataPath(userId, 'exchangeRecords'), []);
  res.json({ success: true, data: records });
});

app.post('/api/exchange-records', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const records = readData(getUserDataPath(userId, 'exchangeRecords'), []);
  const newRecord = {
    ...req.body,
    id: req.body.id || `exchange_${Date.now()}`,
    userId: userId,
    createdAt: req.body.createdAt || new Date().toISOString()
  };
  records.push(newRecord);
  writeData(getUserDataPath(userId, 'exchangeRecords'), records);
  res.json({ success: true, data: newRecord });
});

app.put('/api/exchange-records/:id', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const records = readData(getUserDataPath(userId, 'exchangeRecords'), []);
  const index = records.findIndex(r => r.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ success: false, message: '兑换记录不存在' });
  }
  
  records[index] = {
    ...records[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  writeData(getUserDataPath(userId, 'exchangeRecords'), records);
  res.json({ success: true, data: records[index] });
});

app.get('/api/user-info', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const userInfo = readData(getUserDataPath(userId, 'userInfo'), {
    nickname: '宝贝',
    avatar: null,
    createdAt: new Date().toISOString()
  });
  res.json({ success: true, data: userInfo });
});

app.put('/api/user-info', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const userInfo = {
    ...req.body,
    userId: userId,
    updatedAt: new Date().toISOString()
  };
  writeData(getUserDataPath(userId, 'userInfo'), userInfo);
  res.json({ success: true, data: userInfo });
});

app.listen(PORT, () => {
  console.log(`🚀 宝贝习惯养成后端服务已启动`);
  console.log(`📡 服务地址: http://localhost:${PORT}`);
  console.log(`🏥 健康检查: http://localhost:${PORT}/api/health`);
  console.log(`🔐 微信登录: POST http://localhost:${PORT}/api/auth/wechat`);
});
