const fs = require('fs');
const path = require('path');

const icons = [
  { name: 'home', color: '#FF6B6B', activeColor: '#FF4757', icon: '🏠' },
  { name: 'habit', color: '#51CF66', activeColor: '#40C057', icon: '⭐' },
  { name: 'exchange', color: '#FFD43B', activeColor: '#FAB005', icon: '🎁' },
  { name: 'growth', color: '#74C0FC', activeColor: '#4DABF7', icon: '📈' },
  { name: 'mine', color: '#DA77F2', activeColor: '#CC5DE8', icon: '👤' }
];

function generateSVG(name, color, icon, isActive) {
  const bgColor = isActive ? color : '#E9ECEF';
  const iconColor = isActive ? '#FFFFFF' : '#868E96';
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="81" height="81" viewBox="0 0 81 81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="none"/>
  <text x="40.5" y="55" font-size="40" text-anchor="middle" fill="${iconColor}">${icon}</text>
</svg>`;
}

function generateSimplePNG(name, color, icon, isActive) {
  const svgContent = generateSVG(name, color, icon, isActive);
  const svgPath = path.join(__dirname, 'images', `${name}${isActive ? '-active' : ''}.svg`);
  fs.writeFileSync(svgPath, svgContent);
  console.log(`Generated: ${svgPath}`);
}

icons.forEach(icon => {
  generateSimplePNG(icon.name, icon.color, icon.icon, false);
  generateSimplePNG(icon.name, icon.activeColor, icon.icon, true);
});

console.log('\n✅ 图标生成完成！');
console.log('📁 图标已保存到 images/ 目录');
console.log('\n注意：这些是SVG图标，微信小程序需要PNG格式。');
console.log('你可以使用在线工具将SVG转换为PNG，或者：');
console.log('1. 使用 https://convertio.co/zh/svg-png/ 转换');
console.log('2. 或者使用ImageMagick等工具批量转换');
