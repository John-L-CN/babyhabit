const fs = require('fs');
const path = require('path');

const icons = [
  { name: 'home', color: '#FF6B6B', activeColor: '#FF4757', icon: '🏠', fontSize: 44 },
  { name: 'habit', color: '#51CF66', activeColor: '#40C057', icon: '⭐', fontSize: 52 },
  { name: 'exchange', color: '#FFD43B', activeColor: '#FAB005', icon: '🎁', fontSize: 44 },
  { name: 'growth', color: '#74C0FC', activeColor: '#4DABF7', icon: '📈', fontSize: 44 },
  { name: 'mine', color: '#DA77F2', activeColor: '#CC5DE8', icon: '👧', fontSize: 44 }
];

function generateSVG(name, color, icon, fontSize, isActive) {
  const iconColor = isActive ? color : '#868E96';
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="81" height="81" viewBox="0 0 81 81" xmlns="http://www.w3.org/2000/svg">
  <rect width="81" height="81" fill="none"/>
  <text x="40.5" y="55" font-size="${fontSize}" text-anchor="middle" fill="${iconColor}">${icon}</text>
</svg>`;
}

icons.forEach(icon => {
  const svgPath = path.join(__dirname, 'images', `${icon.name}.svg`);
  const svgActivePath = path.join(__dirname, 'images', `${icon.name}-active.svg`);
  
  fs.writeFileSync(svgPath, generateSVG(icon.name, icon.color, icon.icon, icon.fontSize, false));
  fs.writeFileSync(svgActivePath, generateSVG(icon.name, icon.activeColor, icon.icon, icon.fontSize, true));
  
  console.log(`Generated: ${icon.name}.svg and ${icon.name}-active.svg`);
});

console.log('\n✅ SVG图标重新生成完成！');
