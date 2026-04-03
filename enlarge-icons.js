const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const icons = [
  'home', 'habit', 'exchange', 'growth', 'mine'
];

async function enlargeIcon(name) {
  const normalPath = path.join(__dirname, 'images', `${name}.png`);
  const activePath = path.join(__dirname, 'images', `${name}-active.png`);
  
  for (const iconPath of [normalPath, activePath]) {
    if (fs.existsSync(iconPath)) {
      const image = sharp(iconPath);
      const metadata = await image.metadata();
      
      const enlarged = await sharp(iconPath)
        .resize(81, 81, {
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .toBuffer();
      
      await sharp(enlarged)
        .toFile(iconPath);
      
      console.log(`Enlarged: ${iconPath}`);
    }
  }
}

async function main() {
  console.log('开始放大图标...\n');
  
  for (const icon of icons) {
    await enlargeIcon(icon);
  }
  
  console.log('\n✅ 图标放大完成！');
}

main().catch(console.error);
