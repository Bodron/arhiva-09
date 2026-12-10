import { seeded } from './random.mjs';

function grainGrid(random, count) {
  const grid = Float32Array.from({ length: count ** 2 }, random);
  return (u, v) => {
    const i = Math.floor(u * count);
    const j = Math.floor(v * count);
    const x = u * count - i;
    const y = v * count - j;
    const a = x * x * (3 - 2 * x);
    const b = y * y * (3 - 2 * y);
    const left = i % count;
    const right = (i + 1) % count;
    const top = j % count * count;
    const bottom = (j + 1) % count * count;
    return (grid[top + left] * (1 - a) + grid[top + right] * a) * (1 - b)
      + (grid[bottom + left] * (1 - a) + grid[bottom + right] * a) * b;
  };
}

export function paintSurface(ctx, size, type, seed) {
  const random = seeded(seed);
  const coarse = grainGrid(random, 7);
  const medium = grainGrid(random, 31);
  const fine = grainGrid(random, 87);
  const image = ctx.createImageData(size, size);
  const timber = type === 'wood';
  const metal = type === 'steel' || type === 'paint';
  const tile = type === 'tile' || type === 'rubber';
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const stain = coarse(u, v) - .5;
      const grit = medium(u, v) - .5;
      const speck = fine(u, v) - .5;
      const edge = Math.min(x, y, size - 1 - x, size - 1 - y);
      let gray = 187 + stain * 40 + grit * 36 + speck * 23 + (random() - .5) * 12;
      if (timber) {
        const fibre = Math.sin((v + stain * .018 + grit * .005) * Math.PI * 76);
        gray = 178 + stain * 26 + grit * 34 + fibre * (13 + speck * 12) + speck * 25;
      } else if (metal) {
        gray = 194 + stain * 29 + grit * 13 + speck * 13 + (random() - .5) * 12;
        if (type === 'steel') gray += (Math.sin(v * Math.PI * 296) + speck) * 7;
        if (type === 'paint' && edge < 13) gray += Math.max(0, speck + grit * .3) * 78 * (1 - edge / 13);
      } else if (tile && edge < 6) {
        gray = edge < 2 ? 58 + speck * 17 : edge < 4 ? 117 + grit * 22 : 208 + speck * 16;
      }
      if (type === 'rubber' && edge > 8 && Math.hypot(x % 32 - 16, y % 32 - 16) < 7) gray += 25;
      const index = (y * size + x) * 4;
      image.data[index] = gray + (timber ? 12 : 2);
      image.data[index + 1] = gray;
      image.data[index + 2] = gray - (timber ? 13 : 3);
      image.data[index + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  if (metal || timber) {
    for (let i = 0; i < 85; i++) {
      const x = random() * size;
      const y = random() * size;
      const scratch = 3 + random() * (timber ? 65 : 44);
      ctx.fillStyle = i % 3 ? 'rgba(52,43,34,.15)' : 'rgba(249,244,216,.19)';
      ctx.fillRect(x, y, scratch, i % 8 ? 1 : 2);
    }
  }
}
