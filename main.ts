// The World Today - Friday 4 December 2026
// One deterministic 1024x1024 newspaper front page, drawn with Node stdlib only.
// Stories are the overnight wire picture into 4 Dec (Reuters/AP/BBC/UN/WMO):
// events of 3 Dec in the Americas/Europe are already 4 Dec across Asia-Pacific,
// plus Friday-dawn and Friday-diary items labelled as due today.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { join } from "node:path";

const W = 1024, H = 1024;
const px = new Uint8Array(W * H * 3);
type RGB = [number, number, number];
const PAPER: RGB = [248, 243, 230], INK: RGB = [24, 22, 20], RED: RGB = [178, 24, 32];
const NAVY: RGB = [20, 42, 82], TEAL: RGB = [0, 105, 105], GOLD: RGB = [176, 116, 0];
const PLUM: RGB = [106, 38, 110], GREEN: RGB = [34, 110, 52], GREY: RGB = [92, 88, 80];
const SKY: RGB = [214, 228, 240], SAND: RGB = [240, 224, 188], ROSE: RGB = [242, 214, 210];

function rect(x: number, y: number, w: number, h: number, c: RGB) {
  for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
    for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) {
      const o = (j * W + i) * 3; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2];
    }
}
function frame(x: number, y: number, w: number, h: number, c: RGB, t = 2) {
  rect(x, y, w, t, c); rect(x, y + h - t, w, t, c);
  rect(x, y, t, h, c); rect(x + w - t, y, t, h, c);
}
function disc(cx: number, cy: number, r: number, c: RGB) {
  for (let j = cy - r; j <= cy + r; j++) for (let i = cx - r; i <= cx + r; i++)
    if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= r * r) rect(i, j, 1, 1, c);
}

// 5x7 bitmap font, rows top to bottom, '#' is ink.
const FONT: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["###..", "#..#.", "#...#", "#...#", "#...#", "#..#.", "###.."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", ".#.#.", "..#..", "..#..", "..#..", ".#.#.", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#..##", "#.#.#", "##..#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", "#####"],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["#####", "...#.", "..#..", "...#.", "....#", "#...#", ".###."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  ",": [".....", ".....", ".....", ".....", ".##..", ".##..", ".#..."],
  "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "%": ["##..#", "##.#.", "....#", "...#.", "..#..", ".#...", "#..##"],
  "$": ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", ".#..."],
};
function textW(s: string, scale: number) { return s.length * 6 * scale - scale; }
function drawText(s: string, x: number, y: number, scale: number, c: RGB) {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const glyph = FONT[ch] || FONT["?"];
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++)
      if (glyph[r][col] === "#") rect(cx + col * scale, y + r * scale, scale, scale, c);
    cx += 6 * scale;
  }
}
function wrap(s: string, maxChars: number): string[] {
  const words = s.split(" "); const lines: string[] = []; let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) { lines.push(cur); cur = w; }
    else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}
function block(s: string, x: number, y: number, scale: number, c: RGB, maxChars: number, leading: number) {
  const lines = wrap(s, maxChars);
  lines.forEach((ln, i) => drawText(ln, x, y + i * leading, scale, c));
  return y + lines.length * leading;
}
// Fractional-scale text for the dense grid: glyph pixels map to rounded rects.
function drawTextF(s: string, x: number, y: number, scale: number, c: RGB) {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const glyph = FONT[ch] || FONT["?"];
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++)
      if (glyph[r][col] === "#")
        rect(Math.round(cx + col * scale), Math.round(y + r * scale), Math.ceil(scale), Math.ceil(scale), c);
    cx += 6 * scale;
  }
}

// Lead stories: headline, detail, accent.
const LEADS: [string, string, RGB][] = [
  ["KYIV MALL HIT: AT LEAST 4 DEAD", "Russian strike on Obolon shopping centre, third day of deadly attacks on capital - Reuters/BBC", RED],
  ["HORMUZ TANKER EXPLODES ON MINE", "Iran IRGC says ship hit mine leaving strait by unauthorised route", NAVY],
  ["RECORD EL NINO: STRONGEST SINCE 1950", "WMO: near-100% through Mar 2027, Pacific 3.6C above normal", TEAL],
  ["HUANG GRILLED: CHIPS SMUGGLED TO CHINA", "Nvidia chief tells Senate some AI chips were diverted; spy questions", PLUM],
  ["BITCOIN PLUNGES, CRYPTO UNDER $2TN", "Down about 14% after NSA/Big Tech post-quantum encryption alarm", GOLD],
];

// 39 more stories: region tag, headline, one-line detail. 44 in all with leads.
const STORIES: [string, string, string, RGB][] = [
  ["EUROPE", "GERMANY SUMMONS RUSSIAN ENVOY", "Kyiv embassy windows shattered, cars burned nearby", NAVY],
  ["EUROPE", "DENMARK SIGNS FRENCH NUCLEAR PACT", "Frederiksen-Macron deterrence declaration in Paris", NAVY],
  ["EUROPE", "NORWAY OUSTS NOBEL PEACE CHAIR", "Labour denies Frydnes new term; Trump cries politics", NAVY],
  ["EUROPE", "RUSSIA LOFTS STARLINK-RIVAL SATS", "New Rassvet group to low orbit from Plesetsk", NAVY],
  ["EUROPE", "FAKE BURNHAM-MACRON CALL ROW", "London and Paris dismiss transcript; Kremlin angry", NAVY],
  ["MIDEAST", "GAZA FLOODS: BOY, 5, DROWNS", "4,900+ families displaced; thousands of tents flooded", RED],
  ["MIDEAST", "GAZA FORCE: 500 TROOPS IN 60 DAYS?", "US general Jeffers cites Morocco, Kosovo, Albania deals", RED],
  ["MIDEAST", "EISENKOT BACK ON TRACK IN ISRAEL", "Bennett allies break ranks; 6 Dec coalition deadline", RED],
  ["MIDEAST", "HOUTHI CLAIM KILLS SYRIAN NAVAL CHIEF", "3 officers dead too; Riyadh debris wounds 4", RED],
  ["MIDEAST", "SANAA AIRSTRIKES KILL 2", "Houthi ministry reports homes hit near capital", RED],
  ["ASIA-PAC", "KIM HOME AT DAWN FROM CHINA VISIT", "First state visit; ties at new higher stage", TEAL],
  ["ASIA-PAC", "INDIA EXPANDS PARLIAMENT TO NEAR 850", "From 543 seats; a third reserved for women", TEAL],
  ["ASIA-PAC", "KOREA EX-FIRST LADY: 5 YEARS UPHELD", "Kim Keon Hee luxury-gifts bribery sentence final", TEAL],
  ["ASIA-PAC", "NEPAL: NEAR 4,000 FLOOD MISSING DEAD", "August floods toll now put at 5,366", TEAL],
  ["ASIA-PAC", "CHINA: NO FALLING FOR ROBOTS", "Draft rules curb excessive emotional companionship", TEAL],
  ["ASIA-PAC", "PNG REJECTS BOUGAINVILLE FREEDOM 81-25", "Parliament will not ratify 2019 independence vote", TEAL],
  ["ASIA-PAC", "NIKKEI +1.61%, KOSPI +3.17%", "AI buying lifts Japan/Korea; Hong Kong shares fall", TEAL],
  ["AMERICAS", "US COURT SPLIT ON AR-15 BANS", "Justices hear Connecticut and Chicago-area challenges", PLUM],
  ["AMERICAS", "SENATE SENDS EPSTEIN FILES BILL ON", "Victims and states could sue for records; to Trump", PLUM],
  ["AMERICAS", "MLB LOCKOUT: UNION VOWS FIGHT", "Owners seek salary cap; 2027 season at risk", PLUM],
  ["AMERICAS", "CALIFORNIA STORM: 10IN+ RAIN", "Ventura deluge, rescues; LA/Ventura emergency declared", PLUM],
  ["AMERICAS", "FORT HOOD EXECUTION CLEARED", "Appeals court lifts pause for Nidal Hasan; appeal planned", PLUM],
  ["AMERICAS", "GONZALEZ RETURNS TO VENEZUELA", "Opposition leader ends 2+ years exile in Spain", PLUM],
  ["AMERICAS", "HAITI PUSH TO RETAKE CARREFOUR", "Police, army and Salvadoran troops vs gangs", PLUM],
  ["AMERICAS", "CANADA TO MISS 2030 CLIMATE TARGET", "Carney projects about 25% cut, not 40-45%", PLUM],
  ["AMERICAS", "BOLIVIA EX-ARMY CHIEF GUILTY", "Zuniga gets 15 years for 2024 armed uprising", PLUM],
  ["AFRICA", "SENEGAL BOAT: 100+ FEARED DEAD", "Pirogue aground off Mauritania; toll disputed", GOLD],
  ["AFRICA", "ETHIOPIA: ABIY TO BECOME PRESIDENT", "Lawmakers back switch; Apr 2027, 6-year term", GOLD],
  ["AFRICA", "UN FAMINE ALARM: SUDAN 19M+ HUNGRY", "South Sudan and Somalia also at emergency levels", GOLD],
  ["AFRICA", "BOTSWANA: 40+ ELEPHANTS DEAD", "Suspected water-pump failure investigated", GOLD],
  ["AFRICA", "MALAWI FUEL QUEUES LAST DAYS", "Shortages drive prices up amid forex squeeze", GOLD],
  ["AFRICA", "NIGERIA TO AUDIT CHINESE FIRMS", "Lawmakers cite threat to local jobs", GOLD],
  ["BUSINESS", "US JOBLESS CLAIMS 181,000", "Lowest since 1969 ahead of Friday payrolls", GREEN],
  ["BUSINESS", "JIO-ACCENTURE $480M AI VENTURE", "Enterprise AI joint venture announced in India", GREEN],
  ["TECH", "POST-QUANTUM ENCRYPTION ALARM", "8 tech giants back NSA call to upgrade fast", GREEN],
  ["CULTURE", "RUSSELL BRAND LODGES APPEAL", "Against rape and sexual assault convictions - BBC", GREEN],
  ["TODAY", "INDIA RBI RATE CALL DUE TODAY", "Hike expected; Oct inflation 6.09%, repo 5.50%", RED],
  ["TODAY", "TRUMP TO TSMC ARIZONA GROUND-BREAK", "New foundry; $265bn pledged US chip investment", RED],
  ["TODAY", "US PAYROLLS DUE, MERCOSUR SUMMIT", "About 90k jobs expected; leaders meet in Montevideo", RED],
];

function drawPaper() {
  rect(0, 0, W, H, PAPER);
  rect(0, 0, W, 10, INK); rect(0, H - 10, W, 10, INK);
  // Masthead
  drawText("THE WORLD TODAY", 28, 20, 6, INK);
  drawText("44 STORIES", 820, 24, 3, RED);
  drawText("ONE DAY", 820, 52, 3, GREY);
  rect(0, 78, W, 44, RED);
  drawText("FRIDAY 4 DECEMBER 2026", 28, 88, 4, PAPER);
  drawText("WORLD NEWS IN ONE IMAGE", 640, 94, 2, PAPER);
  // Lead block: big Kyiv panel left, four leads right.
  frame(20, 134, 500, 168, INK, 3); rect(20, 134, 500, 8, RED);
  block(LEADS[0][0], 36, 152, 4, INK, 20, 34);
  wrap(LEADS[0][1], 46).slice(0, 2).forEach((ln, i) => drawTextF(ln, 36, 228 + i * 16, 1.7, GREY));
  // broken-roof skyline strip under the lead detail
  for (let i = 0; i < 8; i++) rect(36 + i * 58, 282 - (i % 3) * 6, 40, 4, NAVY);
  disc(488, 276, 9, GREY); disc(466, 284, 6, GREY);
  let ly = 134;
  for (let i = 1; i < LEADS.length; i++) {
    const h = 40;
    rect(532, ly, 8, h, LEADS[i][2]);
    drawText(LEADS[i][0], 550, ly + 2, 2, INK);
    drawText(LEADS[i][1].slice(0, 76), 550, ly + 21, 1, GREY);
    ly += h + 2;
  }
  rect(20, 310, W - 40, 3, INK);
  // Three-column story grid, column-major so regions stay together.
  const cols = 3, colW = 328, x0 = 20, y0 = 322, gap = 10;
  const perCol = Math.ceil(STORIES.length / cols);
  for (let c = 0; c < cols; c++) {
    let y = y0;
    for (let r = 0; r < perCol; r++) {
      const s = STORIES[c * perCol + r];
      if (!s) break;
      const x = x0 + c * (colW + gap);
      rect(x, y + 2, 6, 36, s[3]);
      drawText(s[0], x + 12, y, 1, s[3]);
      const headLines = wrap(s[1], 31).slice(0, 2);
      headLines.forEach((ln, i) => drawTextF(ln, x + 12, y + 10 + i * 14, 1.7, INK));
      const dy = y + 10 + headLines.length * 14;
      const detLines = wrap(s[2], 52).slice(0, 1);
      detLines.forEach((ln, i) => drawText(ln, x + 12, dy + i * 9, 1, GREY));
      y = dy + detLines.length * 9 + 3;
      rect(x, y - 2, colW, 1, SAND);
    }
  }
  drawText("SOURCES: REUTERS AP BBC UN WMO - OVERNIGHT INTO FRI 4 DEC 2026 - TOLLS AT LOWEST REPORTED", 28, 996, 1, GREY);
}

// Minimal deterministic PNG encoder (truecolour, filter 0 rows).
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePng(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let j = 0; j < H; j++) {
    raw[j * (1 + W * 3)] = 0;
    Buffer.from(px.buffer, j * W * 3, W * 3).copy(raw, j * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit truecolour
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

drawPaper();
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), encodePng());
console.log("stories", LEADS.length + STORIES.length, "wrote", join(outDir, "entry.png"));
