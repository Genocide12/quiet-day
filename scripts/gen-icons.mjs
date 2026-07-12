// Generate PNG icons from SVG using sharp
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const svg = fs.readFileSync(path.join(__dirname, '../public/icons/icon.svg'));

async function main() {
  await sharp(svg, { density: 384 }).resize(192, 192).png().toFile(path.join(__dirname, '../public/icons/icon-192.png'));
  await sharp(svg, { density: 384 }).resize(512, 512).png().toFile(path.join(__dirname, '../public/icons/icon-512.png'));
  await sharp(svg, { density: 384 }).resize(180, 180).png().toFile(path.join(__dirname, '../public/icons/apple-touch-icon.png'));
  console.log('Icons generated: 192, 512, apple-touch');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
