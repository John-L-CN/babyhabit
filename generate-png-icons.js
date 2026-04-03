const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

const icons = [
  { name: 'home', color: '#FF6B6B', activeColor: '#FF4757', emoji: '🏠' },
  { name: 'habit', color: '#51CF66', activeColor: '#40C057', emoji: '⭐' },
  { name: 'exchange', color: '#FFD43B', activeColor: '#FAB005', emoji: '🎁' },
  { name: 'growth', color: '#74C0FC', activeColor: '#4DABF7', emoji: '📈' },
  { name: 'mine', color: '#DA77F2', activeColor: '#CC5DE8', emoji: '👤' }
];

function generatePNG(name, color, emoji, isActive) {
  const canvas = createCanvas(81, 81);
  const ctx = canvas.getContext('2d');
  
  ctx.fillStyle = 'transparent';
  ctx.fillRect(0, 0, 81, 81);
  
  ctx.font = '48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isActive ? color : '#868E96';
  ctx.fillText(emoji, 40.5, 40.5);
  
  const buffer = canvas.toBuffer('image/png');
  const pngPath = path.join(__dirname, 'images', `${name}${isActive ? '-active' : ''}.png`);
  fs.writeFileSync(pngPath, buffer);
  console.log(`Generated PNG: ${pngPath}`);
}

console.log('开始生成PNG图标...\n');

icons.forEach(icon => {
  generatePNG(icon.name, icon.color, icon.emoji, false);
  generatePNG(icon.name, icon.activeColor, icon.emoji, true);
});

console.log('\n✅ PNG图标生成完成！');
console.log('📁 图标已保存到 images/ 目录');
