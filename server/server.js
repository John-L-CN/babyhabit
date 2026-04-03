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

app.get('/api/habits', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  const habits = readData(getUserDataPath(userId, 'habits'), []);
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
  const items = readData(getUserDataPath(userId, 'exchangeItems'), []);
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
