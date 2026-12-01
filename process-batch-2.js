import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const outDir = path.resolve('public/products');
const userUploadDir = 'C:/Users/User/.gemini/antigravity/brain/19016adb-5256-4f64-b2b5-745d71e8e112/.user_uploaded';

const mappings = [
  { file: 'media_1796015098373_fa500f09.webp', name: 'tea-tree-scalp-shampoo' },
  { file: 'media_1796015110287_99faeee9.avif', name: 'keratin-smooth-shampoo' },
  { file: 'media_1796015121697_f0443434.avif', name: 'argan-repair-conditioner' },
  { file: 'media_1796015138822_8691d976.avif', name: 'coconut-moisture-conditioner' },
  { file: 'media_1796015151225_9645d373.jpg', name: 'castor-jojoba-oil' },
  { file: 'media_1796015162489_a8f82598.jpg', name: 'rosemary-growth-oil' },
  { file: 'media_1796015164949_32516f4d.webp', name: 'sea-salt-texture-spray' },
  { file: 'media_1796015184483_9bc6f338.jpg', name: 'matte-styling-clay' },
  { file: 'media_1796015184564_740ae1e9.jpg', name: 'curl-defining-cream' },
];

async function run() {
  for (const m of mappings) {
    const src = path.join(userUploadDir, m.file);
    const dest = path.join(outDir, `${m.name}.webp`);
    if (fs.existsSync(src)) {
      await sharp(src)
        .webp({ quality: 90 })
        .toFile(dest);
      console.log(`Saved ${m.name}.webp`);
    } else {
      console.warn(`File not found: ${src}`);
    }
  }

  // Crop the 3 remaining tools from screenshot 3 (media_1796008689263_5c3ad48a.jpg)
  const ss3 = path.join(userUploadDir, 'media_1796008689263_5c3ad48a.jpg');
  if (fs.existsSync(ss3)) {
    // Row 2, Col 3: Wide-Tooth Wooden Comb
    await sharp(ss3)
      .extract({ left: 475, top: 350, width: 215, height: 215 })
      .webp({ quality: 90 })
      .toFile(path.join(outDir, 'wooden-comb.webp'));
    console.log('Saved wooden-comb.webp');

    // Row 2, Col 4: Boar Bristle Brush
    await sharp(ss3)
      .extract({ left: 700, top: 350, width: 215, height: 215 })
      .webp({ quality: 90 })
      .toFile(path.join(outDir, 'boar-bristle-brush.webp'));
    console.log('Saved boar-bristle-brush.webp');

    // Row 3, Col 4: Silicone Scalp Massager
    await sharp(ss3)
      .extract({ left: 700, top: 645, width: 215, height: 215 })
      .webp({ quality: 90 })
      .toFile(path.join(outDir, 'silicone-scalp-massager.webp'));
    console.log('Saved silicone-scalp-massager.webp');
  }
}

run().catch(console.error);
