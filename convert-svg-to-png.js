const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const imagesDir = path.join(__dirname, 'images');

const svgFiles = [
  'home.svg',
  'home-active.svg',
  'habit.svg',
  'habit-active.svg',
  'exchange.svg',
  'exchange-active.svg',
  'growth.svg',
  'growth-active.svg',
  'mine.svg',
  'mine-active.svg'
];

async function convertSvgToPng(svgFile) {
  const svgPath = path.join(imagesDir, svgFile);
  const pngFile = svgFile.replace('.svg', '.png');
  const pngPath = path.join(imagesDir, pngFile);

  try {
    await sharp(svgPath)
      .resize(81, 81)
      .png()
      .toFile(pngPath);
    console.log(`✅ 转换成功: ${svgFile} -> ${pngFile}`);
  } catch (error) {
    console.error(`❌ 转换失败: ${svgFile}`, error.message);
  }
}

async function convertAll() {
  console.log('开始转换 SVG 图标为 PNG 格式...\n');
  
  for (const svgFile of svgFiles) {
    await convertSvgToPng(svgFile);
  }
  
  console.log('\n✅ 所有图标转换完成！');
}

convertAll().catch(console.error);
