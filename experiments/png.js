// Minimal PNG decoder for screenshots: 8-bit RGB or RGBA, non-interlaced, which is what the browser writes.
// It exists so that the pixel census needs no dependency. Uses only node:zlib.
import {inflateSync} from 'node:zlib';

/**
 * @param {Buffer} buffer a PNG file
 * @returns {{width: number, height: number, channels: 3|4, data: Buffer}} rows top to bottom, `channels` bytes per pixel
 */
export function decodePng(buffer) {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (!signature.every((b, i) => buffer[i] === b)) throw new Error('not a PNG file');
  let offset = 8, width = 0, height = 0, channels = 0;
  const parts = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset), type = buffer.toString('latin1', offset + 4, offset + 8), body = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      const depth = body[8], colour = body[9], interlace = body[12];
      if (depth !== 8 || (colour !== 2 && colour !== 6) || interlace !== 0) throw new Error(`unsupported PNG (bit depth ${depth}, colour type ${colour}, interlace ${interlace})`);
      channels = colour === 6 ? 4 : 3;
    } else if (type === 'IDAT') parts.push(body);
    else if (type === 'IEND') break;
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(parts)), stride = width * channels, data = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)], line = y * (stride + 1) + 1, out = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? data[out + x - channels] : 0, b = y > 0 ? data[out + x - stride] : 0, c = x >= channels && y > 0 ? data[out + x - stride - channels] : 0;
      let value = raw[line + x];
      if (filter === 1) value += a;
      else if (filter === 2) value += b;
      else if (filter === 3) value += (a + b) >> 1;
      else if (filter === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      else if (filter !== 0) throw new Error('unknown PNG filter ' + filter);
      data[out + x] = value & 255;
    }
  }
  return {width, height, channels, data};
}

/**
 * Count the pixels of each given colour.
 * @param {{width: number, height: number, channels: number, data: Buffer}} image
 * @param {Record<string, [number, number, number]>} colours id -> [r, g, b]
 * @returns {Record<string, number>}
 */
export function countColours(image, colours) {
  const index = new Map(Object.entries(colours).map(([id, [r, g, b]]) => [(r << 16) | (g << 8) | b, id]));
  const counts = Object.fromEntries(Object.keys(colours).map(id => [id, 0]));
  const {data, channels} = image;
  for (let i = 0; i < data.length; i += channels) {
    const id = index.get((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
    if (id !== undefined) counts[id]++;
  }
  return counts;
}
