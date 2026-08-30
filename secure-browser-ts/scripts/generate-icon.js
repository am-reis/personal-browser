// One-time icon generator - not part of the app's runtime or build pipeline.
// Regenerating requires: npm install --no-save pngjs
const { PNG } = require('pngjs');
const fs = require('fs');
const path = require('path');

const SIZE = 256;
const png = new PNG({ width: SIZE, height: SIZE });

const BG = [0x1a, 0x2a, 0x4a]; // deep navy
const BG_LIGHT = [0x2b, 0x3f, 0x66]; // subtle diagonal gradient accent
const LOCK = [0xf4, 0xf6, 0xf9]; // near-white

function setPixel(x, y, [r, g, b], a = 255) {
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
  const idx = (SIZE * y + x) << 2;
  png.data[idx] = r;
  png.data[idx + 1] = g;
  png.data[idx + 2] = b;
  png.data[idx + 3] = a;
}

// Rounded-square background with a soft diagonal gradient
const RADIUS = 40;
function insideRoundedSquare(x, y) {
  const corners = [
    [RADIUS, RADIUS], [SIZE - RADIUS, RADIUS],
    [RADIUS, SIZE - RADIUS], [SIZE - RADIUS, SIZE - RADIUS]
  ];
  if (x >= RADIUS && x <= SIZE - RADIUS) return true;
  if (y >= RADIUS && y <= SIZE - RADIUS) return true;
  return corners.some(([cx, cy]) => {
    const inCornerBox =
      (x < RADIUS || x > SIZE - RADIUS) && (y < RADIUS || y > SIZE - RADIUS);
    if (!inCornerBox) return false;
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= RADIUS * RADIUS;
  });
}

for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    if (!insideRoundedSquare(x, y)) continue;
    const t = (x + y) / (SIZE * 2); // 0..1 diagonal blend
    const color = BG.map((c, i) => Math.round(c + (BG_LIGHT[i] - c) * t));
    setPixel(x, y, color);
  }
}

// Padlock: shackle (arc) + body (rounded rect)
const cx = SIZE / 2;
const shackleCenterY = SIZE * 0.42;
const shackleOuterR = 46;
const shackleInnerR = 30;
const shackleThicknessTopY = shackleCenterY; // arc drawn for y <= shackleCenterY only (top half + sides down to body)

for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const dx = x - cx;
    const dy = y - shackleCenterY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const inRing = dist <= shackleOuterR && dist >= shackleInnerR;
    // Only draw the top arc and the two vertical legs down to the lock body
    const isTopArc = inRing && y <= shackleCenterY;
    const legLeft = x >= cx - shackleOuterR && x <= cx - shackleInnerR && y > shackleCenterY && y <= SIZE * 0.58;
    const legRight = x <= cx + shackleOuterR && x >= cx + shackleInnerR && y > shackleCenterY && y <= SIZE * 0.58;
    if (isTopArc || legLeft || legRight) {
      setPixel(x, y, LOCK);
    }
  }
}

// Lock body: rounded rectangle
const bodyX0 = SIZE * 0.28, bodyX1 = SIZE * 0.72;
const bodyY0 = SIZE * 0.52, bodyY1 = SIZE * 0.82;
const bodyRadius = 14;

function insideRoundedRect(x, y, x0, y0, x1, y1, r) {
  if (x >= x0 + r && x <= x1 - r && y >= y0 && y <= y1) return true;
  if (x >= x0 && x <= x1 && y >= y0 + r && y <= y1 - r) return true;
  const corners = [[x0 + r, y0 + r], [x1 - r, y0 + r], [x0 + r, y1 - r], [x1 - r, y1 - r]];
  return corners.some(([ccx, ccy]) => {
    const inCornerBox = (x < x0 + r || x > x1 - r) && (y < y0 + r || y > y1 - r) && x >= x0 && x <= x1 && y >= y0 && y <= y1;
    if (!inCornerBox) return false;
    const dx = x - ccx, dy = y - ccy;
    return dx * dx + dy * dy <= r * r;
  });
}

for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    if (insideRoundedRect(x, y, bodyX0, bodyY0, bodyX1, bodyY1, bodyRadius)) {
      setPixel(x, y, LOCK);
    }
  }
}

// Keyhole cutout (small circle + tapered slot), punched back to background color
const keyholeCx = cx, keyholeCy = SIZE * 0.63, keyholeR = 8;
for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const dx = x - keyholeCx, dy = y - keyholeCy;
    const inCircle = dx * dx + dy * dy <= keyholeR * keyholeR;
    const inSlot = Math.abs(x - keyholeCx) <= 4 && y >= keyholeCy && y <= SIZE * 0.74;
    if (inCircle || inSlot) {
      const t = (x + y) / (SIZE * 2);
      const color = BG.map((c, i) => Math.round(c + (BG_LIGHT[i] - c) * t));
      setPixel(x, y, color);
    }
  }
}

const outPath = path.join(__dirname, '..', 'build', 'icon.png');
png.pack().pipe(fs.createWriteStream(outPath)).on('finish', () => {
  console.log('Icon written to', outPath);
});
