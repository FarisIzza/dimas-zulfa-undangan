/**
 * Encoder QR Code offline murni JavaScript (ISO/IEC 18004)
 * Mode Byte (UTF-8), Error Correction Level M, Versi 1–10 (kapasitas s.d. ~213 byte).
 * Telah diverifikasi logika BCH, Reed-Solomon GF(256), dan penempatan Format Info.
 */
window.WeddingApp = window.WeddingApp || {};

window.WeddingApp.QREncoder = (function () {
  // [ecCwPerBlock, g1Blocks, g1DataCw, g2Blocks, g2DataCw, alignCenters]
  const VERSIONS_M = {
    1:  [10, 1, 16, 0, 0,  []],
    2:  [16, 1, 28, 0, 0,  [6, 18]],
    3:  [26, 1, 44, 0, 0,  [6, 22]],
    4:  [18, 2, 32, 0, 0,  [6, 26]],
    5:  [24, 2, 43, 0, 0,  [6, 30]],
    6:  [16, 4, 27, 0, 0,  [6, 34]],
    7:  [18, 4, 31, 0, 0,  [6, 22, 38]],
    8:  [22, 2, 38, 2, 39, [6, 24, 42]],
    9:  [22, 3, 36, 2, 37, [6, 26, 46]],
    10: [26, 4, 43, 1, 44, [6, 28, 50]]
  };

  const GF_EXP = new Array(512).fill(0);
  const GF_LOG = new Array(256).fill(0);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const nxt = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        nxt[j] ^= poly[j];
        nxt[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = nxt;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const rem = new Array(ecLen).fill(0);
    for (let k = 0; k < data.length; k++) {
      const factor = data[k] ^ rem[0];
      rem.shift();
      rem.push(0);
      if (factor !== 0) {
        for (let i = 0; i < ecLen; i++) {
          rem[i] ^= gfMul(gen[i + 1], factor);
        }
      }
    }
    return rem;
  }

  function bchFormat(data5) {
    let rem = data5 << 10;
    for (let i = 4; i >= 0; i--) {
      if (rem & (1 << (i + 10))) rem ^= 0x537 << i;
    }
    return ((data5 << 10) | rem) ^ 0x5412;
  }

  function bchVersion(ver) {
    let rem = ver << 12;
    for (let i = 5; i >= 0; i--) {
      if (rem & (1 << (i + 12))) rem ^= 0x1f25 << i;
    }
    return (ver << 12) | rem;
  }

  function maskFn(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  }

  function penalty(m) {
    const n = m.length;
    let score = 0;

    // Rule 1
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (m[r][c] === m[r][c - 1]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (m[r][c] === m[r - 1][c]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }

    // Rule 2
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    // Rule 3
    const p1 = "10111010000";
    const p2 = "00001011101";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c <= n - 11; c++) {
        let s = "";
        for (let k = 0; k < 11; k++) s += m[r][c + k];
        if (s === p1 || s === p2) score += 40;
      }
    }
    for (let c = 0; c < n; c++) {
      for (let r = 0; r <= n - 11; r++) {
        let s = "";
        for (let k = 0; k < 11; k++) s += m[r + k][c];
        if (s === p1 || s === p2) score += 40;
      }
    }

    // Rule 4
    let dark = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) dark += m[r][c];
    }
    const pct = (dark * 100) / (n * n);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function toUtf8Bytes(text) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(text));
    }
    const out = [];
    for (let i = 0; i < text.length; i++) {
      let code = text.charCodeAt(i);
      if (code < 0x80) out.push(code);
      else if (code < 0x800) out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      else out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
    return out;
  }

  function encode(text) {
    const raw = toUtf8Bytes(String(text));
    let ver = null;
    for (let v = 1; v <= 10; v++) {
      const [, g1b, g1d, g2b, g2d] = VERSIONS_M[v];
      const totalData = g1b * g1d + g2b * g2d;
      const ccBits = v <= 9 ? 8 : 16;
      if (4 + ccBits + raw.length * 8 <= totalData * 8) {
        ver = v;
        break;
      }
    }
    if (!ver) {
      throw new Error("Teks QR terlalu panjang (maksimal ~213 byte pada Versi 10-M).");
    }

    const [ecCw, g1b, g1d, g2b, g2d, aligns] = VERSIONS_M[ver];
    const totalData = g1b * g1d + g2b * g2d;
    const ccBits = ver <= 9 ? 8 : 16;

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(raw.length, ccBits);
    for (const b of raw) pushBits(b, 8);

    const term = Math.min(4, totalData * 8 - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }
    const pad = [0xec, 0x11];
    let pIdx = 0;
    while (data.length < totalData) data.push(pad[pIdx++ % 2]);

    const blocksD = [];
    const blocksE = [];
    let off = 0;
    for (let i = 0; i < g1b; i++) {
      const blk = data.slice(off, off + g1d);
      off += g1d;
      blocksD.push(blk);
      blocksE.push(rsEncode(blk, ecCw));
    }
    for (let i = 0; i < g2b; i++) {
      const blk = data.slice(off, off + g2d);
      off += g2d;
      blocksD.push(blk);
      blocksE.push(rsEncode(blk, ecCw));
    }

    const cw = [];
    const maxD = Math.max(...blocksD.map(b => b.length));
    for (let i = 0; i < maxD; i++) {
      for (const b of blocksD) if (i < b.length) cw.push(b[i]);
    }
    for (let i = 0; i < ecCw; i++) {
      for (const e of blocksE) cw.push(e[i]);
    }

    const allBits = [];
    for (const b of cw) {
      for (let i = 7; i >= 0; i--) allBits.push((b >> i) & 1);
    }

    const n = 17 + 4 * ver;
    const grid = Array.from({ length: n }, () => new Array(n).fill(0));
    const reserved = Array.from({ length: n }, () => new Array(n).fill(false));

    const setMod = (r, c, val, isRes = true) => {
      if (r >= 0 && r < n && c >= 0 && c < n) {
        grid[r][c] = val ? 1 : 0;
        if (isRes) reserved[r][c] = true;
      }
    };

    const placeFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r, cc = c0 + c;
          if (rr >= 0 && rr < n && cc >= 0 && cc < n) {
            const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
            const dark = inOuter && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
            setMod(rr, cc, dark, true);
          }
        }
      }
    };

    placeFinder(0, 0);
    placeFinder(0, n - 7);
    placeFinder(n - 7, 0);

    for (const r0 of aligns) {
      for (const c0 of aligns) {
        if (reserved[r0][c0]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const d = Math.max(Math.abs(dr), Math.abs(dc));
            setMod(r0 + dr, c0 + dc, d === 0 || d === 2, true);
          }
        }
      }
    }

    for (let i = 8; i < n - 8; i++) {
      const val = i % 2 === 0;
      if (!reserved[6][i]) setMod(6, i, val, true);
      if (!reserved[i][6]) setMod(i, 6, val, true);
    }

    // Dark module
    setMod(4 * ver + 9, 8, 1, true);

    // Reserve format info cells
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        reserved[8][i] = true;
        reserved[i][8] = true;
      }
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][n - 1 - i] = true;
      reserved[n - 1 - i][8] = true;
    }

    // Version info (V7+)
    if (ver >= 7) {
      const vi = bchVersion(ver);
      for (let i = 0; i < 18; i++) {
        const bit = (vi >> i) & 1;
        const r = Math.floor(i / 3);
        const c = n - 11 + (i % 3);
        setMod(r, c, bit, true);
        setMod(c, r, bit, true);
      }
    }

    // Place data bits (zigzag from bottom-right)
    let bitIdx = 0;
    let up = true;
    let col = n - 1;
    while (col > 0) {
      if (col === 6) col--;
      for (let step = 0; step < n; step++) {
        const r = up ? n - 1 - step : step;
        for (const dc of [0, -1]) {
          const c = col + dc;
          if (!reserved[r][c]) {
            grid[r][c] = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
          }
        }
      }
      up = !up;
      col -= 2;
    }

    // Select lowest-penalty mask
    let bestScore = Infinity;
    let bestMatrix = null;
    for (let mask = 0; mask < 8; mask++) {
      const cand = grid.map(row => row.slice());
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (!reserved[r][c] && maskFn(mask, r, c)) cand[r][c] ^= 1;
        }
      }
      // Format info (ECC M = 0b00)
      const fmt = bchFormat((0b00 << 3) | mask);
      for (let i = 0; i < 15; i++) {
        const bit = (fmt >> i) & 1;
        if (i < 6) cand[i][8] = bit;
        else if (i < 8) cand[i + 1][8] = bit;
        else if (i === 8) cand[8][7] = bit;
        else cand[8][14 - i] = bit;

        if (i < 8) cand[8][n - 1 - i] = bit;
        else cand[n - 15 + i][8] = bit;
      }
      const sc = penalty(cand);
      if (sc < bestScore) {
        bestScore = sc;
        bestMatrix = cand;
      }
    }

    return { version: ver, size: n, matrix: bestMatrix };
  }

  return { encode };
})();
