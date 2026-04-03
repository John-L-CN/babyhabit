const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function getDataFilePath(filename) {
  return path.join(dataDir, `${filename}.json`);
}

function readData(filename, defaultValue = []) {
  const filePath = getDataFilePath(filename);
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error(`读取 ${filename} 数据失败:`, error);
  }
  return defaultValue;
}

function writeData(filename, data) {
  const filePath = getDataFilePath(filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error(`写入 ${filename} 数据失败:`, error);
    return false;
  }
}

module.exports = {
  readData,
  writeData
};
