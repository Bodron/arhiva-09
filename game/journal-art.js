import { seeded } from './random.mjs';

const width = 640;
const height = 680;
const cache = new Map();
const mono = 'ui-monospace, Menlo, Consolas, monospace';
const palettes = {
  field: ['#d4b789', '#f3e3bf', '#33261d', '#825234'],
  index: ['#c5ab80', '#eee0b6', '#30241b', '#68543a'],
  manual: ['#93a8a6', '#d7e1d6', '#263132', '#345b57'],
  report: ['#bd9a68', '#efe0b7', '#35271d', '#8b4d30'],
  calibration: ['#a4b5b8', '#e0e6dd', '#23333a', '#466b77'],
};

function rounded(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function write(ctx, value, x, y, size, color, weight = 500, font = mono) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillText(value, x, y);
}

function paragraph(ctx, value, x, y, maxWidth, size, color, lineHeight = size * 1.25) {
  ctx.font = `500 ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  let line = '';
  for (const word of value.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = next;
    }
  }
  if (line) ctx.fillText(line, x, y);
  return y + lineHeight;
}

function paper(ctx, entry) {
  const [edge, center, ink, accent] = palettes[entry.kind];
  const right = 599;
  const left = 78;
  const rightInset = 557;
  const pad = rightInset - left;
  const binder = entry.kind === 'field' || entry.kind === 'manual';

  if (binder) {
    ctx.fillStyle = entry.kind === 'field' ? '#5e4935' : '#2f4948';
    rounded(ctx, 25, 21, 587, 639, 19);
    ctx.fill();
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(40, 25);
  ctx.lineTo(565, 25);
  ctx.lineTo(right, 59);
  ctx.lineTo(right, 648);
  ctx.lineTo(42, 652);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(40, 0, right, 640);
  gradient.addColorStop(0, edge);
  gradient.addColorStop(.28, center);
  gradient.addColorStop(.78, center);
  gradient.addColorStop(1, edge);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.clip();
  const random = seeded(79);
  for (let i = 0; i < 5900; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(71,49,32,.055)' : 'rgba(255,255,255,.17)';
    ctx.fillRect(40 + random() * 563, 22 + random() * 632, 1 + random() * 2, 1 + random() * 2);
  }
  ctx.restore();

  ctx.fillStyle = edge;
  ctx.beginPath();
  ctx.moveTo(565, 25);
  ctx.lineTo(right, 59);
  ctx.lineTo(565, 59);
  ctx.fill();
  if (binder) {
    ctx.fillStyle = accent;
    for (const y of [120, 220, 320, 420, 520, 620]) {
      rounded(ctx, 32, y, 25, 9, 4);
      ctx.fill();
    }
  }

  write(ctx, entry.category, left, 88, 16, accent, 800);
  ctx.fillStyle = ink;
  ctx.font = '850 47px system-ui, sans-serif';
  ctx.fillText(entry.title, left, 156, pad);
  ctx.fillStyle = accent;
  ctx.fillRect(left, 177, pad, 3);

  let y = 218;
  if (entry.intro) y = paragraph(ctx, entry.intro, left, y, pad, 28, ink, 35) + 13;
  if (entry.symbols) {
    const cell = pad / 4;
    ctx.textAlign = 'center';
    for (const [i, symbol] of entry.symbols.entries()) {
      const x = left + i * cell;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 3, y, cell - 7, 126);
      write(ctx, symbol.icon, x + cell / 2, y + 58, 51, ink, 700, 'Georgia, serif');
      write(ctx, symbol.digit, x + cell / 2, y + 105, 33, accent, 800);
    }
    ctx.textAlign = 'left';
    y += 158;
  }
  if (entry.values) {
    for (const [i, value] of entry.values.entries()) {
      const x = left + i * (pad / 2);
      ctx.strokeStyle = accent;
      ctx.strokeRect(x + 1, y, pad / 2 - 9, 81);
      write(ctx, value.label, x + 16, y + 50, 27, ink, 750, 'system-ui, sans-serif');
      write(ctx, value.digit, x + pad / 2 - 46, y + 52, 36, accent, 800);
    }
    y += 124;
  }

  for (const section of entry.sections ?? []) {
    write(ctx, section.title, left, y, 25, accent, 850, 'system-ui, sans-serif');
    y = paragraph(ctx, section.text, left, y + 43, pad, 28, ink, 35) + 29;
  }

  ctx.strokeStyle = accent;
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 62, 510, 559);
  if (entry.kind === 'index') {
    ctx.globalAlpha = .65;
    write(ctx, 'REGISTRU INTERN', left, 554, 18, accent, 800);
    ctx.globalAlpha = 1;
  }
}

function instrument(ctx, category, title) {
  const shell = ctx.createLinearGradient(40, 70, 600, 643);
  shell.addColorStop(0, '#52727a');
  shell.addColorStop(.21, '#243941');
  shell.addColorStop(1, '#101a21');
  ctx.fillStyle = shell;
  rounded(ctx, 31, 47, 578, 586, 27);
  ctx.fill();
  ctx.strokeStyle = '#79949a';
  ctx.lineWidth = 2;
  ctx.stroke();

  for (const x of [57, 584]) for (const y of [73, 609]) {
    ctx.fillStyle = '#0b1217';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#789498';
    ctx.fillRect(x - 4, y, 8, 1);
  }
  write(ctx, category, 87, 115, 18, '#b4d4d7', 800);
  write(ctx, title, 85, 181, 47, '#e8fdff', 800, 'system-ui, sans-serif');
}

function signal(ctx, entry) {
  instrument(ctx, entry.category, entry.title);
  ctx.fillStyle = '#0b1c21';
  rounded(ctx, 78, 224, 484, 265, 12);
  ctx.fill();
  ctx.strokeStyle = '#547d86';
  ctx.stroke();
  ctx.strokeStyle = '#254046';
  ctx.lineWidth = 1;
  for (let x = 96; x <= 544; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 244);
    ctx.lineTo(x, 469);
    ctx.stroke();
  }
  for (let y = 252; y <= 468; y += 24) {
    ctx.beginPath();
    ctx.moveTo(96, y);
    ctx.lineTo(544, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#a4f4e1';
  ctx.lineWidth = 5;
  ctx.shadowColor = '#77e2cc';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(96, 421);
  const cell = 112;
  for (const [index, pulse] of entry.sequence.entries()) {
    const span = pulse === 'lung' ? 76 : 34;
    const start = 96 + index * cell + (cell - span) / 2;
    for (const [x, y] of [[start, 421], [start, 300], [start + span, 300], [start + span, 421], [96 + (index + 1) * cell, 421]]) {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.textAlign = 'center';
  for (const [index, pulse] of entry.sequence.entries()) {
    const x = 96 + (index + .5) * cell;
    write(ctx, String(index + 1), x, 530, 17, '#91b5bb', 700);
    write(ctx, pulse, x, 575, 25, '#d5f7f2', 800);
  }
  ctx.textAlign = 'left';
}

function fuse(ctx, entry) {
  instrument(ctx, entry.category, entry.title);
  ctx.fillStyle = '#0c1519';
  rounded(ctx, 78, 224, 484, 267, 12);
  ctx.fill();
  const glow = ctx.createRadialGradient(320, 340, 18, 320, 340, 245);
  glow.addColorStop(0, '#5a4936');
  glow.addColorStop(1, '#0c1519');
  ctx.fillStyle = glow;
  ctx.fillRect(89, 236, 462, 240);
  ctx.save();
  ctx.translate(320, 353);
  ctx.rotate(-.19);
  ctx.shadowColor = '#000a';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 24;

  const ceramic = ctx.createLinearGradient(0, -47, 0, 47);
  ceramic.addColorStop(0, '#ffe3a4');
  ceramic.addColorStop(.18, '#f5b957');
  ceramic.addColorStop(.56, '#c87732');
  ceramic.addColorStop(1, '#6b381e');
  ctx.fillStyle = ceramic;
  rounded(ctx, -161, -47, 322, 94, 24);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  const metal = ctx.createLinearGradient(0, -54, 0, 54);
  metal.addColorStop(0, '#bcb49c');
  metal.addColorStop(.2, '#fff3d5');
  metal.addColorStop(.55, '#baa98c');
  metal.addColorStop(1, '#62594e');
  for (const x of [-171, 116]) {
    rounded(ctx, x, -54, 55, 108, 15);
    ctx.fillStyle = metal;
    ctx.fill();
    ctx.fillStyle = '#eee0c2';
    ctx.fillRect(x + 10, -43, 2, 84);
  }
  ctx.fillStyle = '#ffe2a9';
  ctx.fillRect(-56, -7, 112, 15);
  ctx.restore();
  ctx.textAlign = 'center';
  write(ctx, entry.condition, 320, 574, 27, '#d9e6d9', 750, 'system-ui, sans-serif');
  ctx.textAlign = 'left';
}

export function entryImage(entry) {
  const key = entry.id + (entry.condition ?? '');
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (entry.kind === 'signal') signal(ctx, entry);
  else if (entry.kind === 'fuse') fuse(ctx, entry);
  else paper(ctx, entry);
  const source = canvas.toDataURL('image/webp', .88);
  cache.set(key, source);
  return source;
}
