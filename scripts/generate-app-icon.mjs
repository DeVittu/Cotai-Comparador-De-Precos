import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const name = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
}

function png(size, paint) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const [red, green, blue, alpha] = paint(x, y, size);
      const index = row + 1 + x * 4;
      raw[index] = red;
      raw[index + 1] = green;
      raw[index + 2] = blue;
      raw[index + 3] = alpha;
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function mark(x, y, size) {
  const center = size / 2;
  const dx = x - center;
  const dy = y - center;
  const distance = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const outer = size * 0.3;
  const inner = size * 0.175;
  const inRing = distance <= outer && distance >= inner && Math.abs(angle) > 0.95;
  const capRadius = (outer - inner) / 2;
  const capCenter = (outer + inner) / 2;
  const edge = 0.95;
  const leftCap = Math.hypot(dx - Math.cos(-edge) * capCenter, dy - Math.sin(-edge) * capCenter) <= capRadius;
  const rightCap = Math.hypot(dx - Math.cos(edge) * capCenter, dy - Math.sin(edge) * capCenter) <= capRadius;
  return inRing || leftCap || rightCap;
}

function icon(x, y, size) {
  return mark(x, y, size) ? [255, 255, 255, 255] : [22, 101, 52, 255];
}

function foreground(x, y, size) {
  return mark(x, y, size) ? [255, 255, 255, 255] : [0, 0, 0, 0];
}

function background() {
  return [22, 101, 52, 255];
}

function splash(x, y, size) {
  const drawn = mark(x - size * 0.18, y, size * 0.62);
  return drawn ? [255, 255, 255, 255] : [22, 101, 52, 255];
}

mkdirSync("assets", { recursive: true });
writeFileSync("assets/icon-only.png", png(1024, icon));
writeFileSync("assets/icon-foreground.png", png(1024, foreground));
writeFileSync("assets/icon-background.png", png(1024, background));
writeFileSync("assets/splash.png", png(1024, splash));
writeFileSync("assets/splash-dark.png", png(1024, splash));
