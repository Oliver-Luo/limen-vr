// Minimal MIT-licensed ISO/IEC 18004 QR Code encoder (Byte mode, EC level L, Versions 1..6)
// Zero external dependencies — enables offline LAN roadshow QR display in ?director=1 mode.
// Copyright (c) 2026 Oliver-Luo

const VER_SPEC = [
  null,
  { size: 21, dataCW: 19, ecCW: 7, align: [] },
  { size: 25, dataCW: 34, ecCW: 10, align: [6, 18] },
  { size: 29, dataCW: 55, ecCW: 15, align: [6, 22] },
  { size: 33, dataCW: 80, ecCW: 20, align: [6, 26] },
  { size: 37, dataCW: 108, ecCW: 26, align: [6, 30] },
  { size: 41, dataCW: 136, ecCW: 18, blocks: 2, align: [6, 34] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(ecLen) {
  let g = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(g.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < g.length; j++) {
      next[j] ^= g[j];
      next[j + 1] ^= gfMul(g[j], root);
    }
    g = next;
  }
  return g;
}

function rsEncode(data, ecLen) {
  const gen = rsGenerator(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1];
    rem[ecLen - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return rem;
}

function formatBits(mask) {
  // EC level L = 01
  const data = (0b01 << 3) | mask;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if (rem & (1 << i)) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

export function encodeQR(text) {
  const bytes = new TextEncoder().encode(text);
  let ver = 0;
  for (let v = 1; v < VER_SPEC.length; v++) {
    // Byte mode header: 4 bits mode + 8 bits len + bytes + 4 bits terminator
    if (bytes.length + 2 <= VER_SPEC[v].dataCW) {
      ver = v;
      break;
    }
  }
  if (!ver) return null;

  const spec = VER_SPEC[ver];
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  const maxBits = spec.dataCW * 8;
  pushBits(0, Math.min(4, maxBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    dataBytes.push(b);
  }
  const pad = [0xec, 0x11];
  for (let i = 0; dataBytes.length < spec.dataCW; i++) dataBytes.push(pad[i & 1]);

  const blocks = spec.blocks || 1;
  const blockLen = spec.dataCW / blocks;
  const dataBlocks = [];
  const ecBlocks = [];
  for (let b = 0; b < blocks; b++) {
    const slice = dataBytes.slice(b * blockLen, (b + 1) * blockLen);
    dataBlocks.push(slice);
    ecBlocks.push(rsEncode(slice, spec.ecCW));
  }
  const stream = [];
  for (let i = 0; i < blockLen; i++) {
    for (let b = 0; b < blocks; b++) stream.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < spec.ecCW; i++) {
    for (let b = 0; b < blocks; b++) stream.push(ecBlocks[b][i]);
  }

  const n = spec.size;
  const mat = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
  const reserved = Array.from({ length: n }, () => new Uint8Array(n));
  const setMod = (r, c, v) => {
    if (r >= 0 && r < n && c >= 0 && c < n) {
      mat[r][c] = v ? 1 : 0;
      reserved[r][c] = 1;
    }
  };

  // Finder patterns + separators
  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || r >= n || c < 0 || c >= n) continue;
        const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = inside && (
          dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
          (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
        );
        setMod(r, c, dark ? 1 : 0);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, n - 7);
  drawFinder(n - 7, 0);

  // Alignment patterns
  for (const r of spec.align) {
    for (const c of spec.align) {
      if (reserved[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setMod(r + dr, c + dc, dark ? 1 : 0);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    if (!reserved[6][i]) setMod(6, i, (i & 1) === 0 ? 1 : 0);
    if (!reserved[i][6]) setMod(i, 6, (i & 1) === 0 ? 1 : 0);
  }
  setMod(n - 8, 8, 1); // Dark module

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      reserved[8][i] = 1;
      reserved[i][8] = 1;
    }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][n - 1 - i] = 1;
    reserved[n - 1 - i][8] = 1;
  }

  // Place data bits with mask 0 ((r + c) % 2 === 0)
  const mask = 0;
  let bitIdx = 0;
  const totalBits = stream.length * 8;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    const upward = (((n - 1 - col) >> 1) & 1) === 0;
    for (let step = 0; step < n; step++) {
      const row = upward ? n - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx;
        if (reserved[row][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (stream[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        if (((row + c) & 1) === 0) bit ^= 1;
        mat[row][c] = bit;
      }
    }
  }

  // Write format info
  const fmt = formatBits(mask);
  const fCoords1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  const fCoords2 = [
    [n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8],
    [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1],
  ];
  for (let i = 0; i < 15; i++) {
    const bit = (fmt >> i) & 1;
    mat[fCoords1[i][0]][fCoords1[i][1]] = bit;
    mat[fCoords2[i][0]][fCoords2[i][1]] = bit;
  }

  return mat;
}

export function renderQRToSVG(text, fg = '#16110a', bg = '#f7efe0') {
  const mat = encodeQR(text);
  if (!mat) return '';
  const n = mat.length;
  const pad = 2;
  const total = n + pad * 2;
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (mat[r][c] === 1) {
        d += `M${c + pad},${r + pad}h1v1h-1z`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${d}" fill="${fg}"/></svg>`;
}
