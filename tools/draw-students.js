/* ProvenPath — draws the student groups shown on the public pages, as assets/students/<name>.svg.
   Every student is an original drawing, not a picture or likeness of a real person. Run: node tools/draw-students.js
   A scene is a list of people (x across, looks, face, arms) plus things they hold and shapes that float around them.
   Positions are measured from the middle of the face: shoulders are at y 112, the picture ends at about y 250. */
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../assets/students");
const W = 680, H = 440;

const SKIN = { a: ["#e9b98f", "#d59c70"], b: ["#d79b6c", "#bf8053"], c: ["#b97a4e", "#9d6239"], d: ["#94593a", "#7a4529"] };
const GOLD = "#e8b547", CREAM = "#fbf4df", RUST = "#c4512f", TEAL = "#1f7f6c", PLUM = "#8a3a5c", LEAF = "#6f9a4a", INK = "#231815";

const dark = (hex, k = .8) => "#" + hex.slice(1).match(/../g).map(h => Math.round(parseInt(h, 16) * k).toString(16).padStart(2, "0")).join("");
const line = (d, c, w, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const fill = (d, c, more = "") => `<path d="${d}" fill="${c}" ${more}/>`;
const dot = (x, y, r, c, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${more}/>`;
const at = (x, y, s, rot = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${s}</g>`;

// ---------- faces ----------
const FACE = "M-45-12C-45-64 45-64 45-12C45 24 25 57 0 57C-25 57-45 24-45-12Z";
const eyes = (look = [0, 0], big = 1) => `<g class="blink">${[-18, 18].map(x => `<ellipse cx="${x}" cy="0" rx="${7.5 * big}" ry="${8.5 * big}" fill="#fff"/>${dot(x + look[0], look[1], 5.2, INK)}${dot(x + look[0] + 1.8, look[1] - 2, 1.6, "#fff")}`).join("")}</g>`;
const happyEyes = line("M-26 2Q-18-8-10 2M10 2Q18-8 26 2", INK, 4);
const brows = (l, r) => line(`M-28 ${-16 - l}Q-19 ${-22 - l}-9 ${-16 - l * .8}M9 ${-16 - r * .8}Q19 ${-22 - r} 28 ${-16 - r}`, INK, 4.2);
const grin = (w = 17, h = 19) => `<path d="M${-w} 25Q0 31 ${w} 25Q${w - 2} ${25 + h} 0 ${25 + h}Q${-w + 2} ${25 + h} ${-w} 25Z" fill="#6d1f22"/><path d="M${-w + 2} 26.500Q0 32 ${w - 2} 26.500L${w - 4} 32Q0 37 ${-w + 4} 32Z" fill="#fff"/>`;
const MOODS = {
  laugh: () => brows(3, 3) + happyEyes + grin(19, 23),
  joy: () => brows(4, 4) + eyes() + grin(18, 19),
  smile: () => brows(1, 1) + eyes() + line("M-14 28Q0 41 14 28", "#7a2b26", 4),
  warm: () => brows(2, 2) + happyEyes + line("M-15 27Q0 42 15 27", "#7a2b26", 4),
  wow: () => brows(9, 9) + eyes([0, -1], 1.15) + `<ellipse cx="0" cy="35" rx="8.500" ry="11" fill="#6d1f22"/><ellipse cx="0" cy="41" rx="5.500" ry="4" fill="#d3696a"/>`,
  think: () => brows(1, 9) + eyes([3, -4]) + line("M-9 32Q2 31 12 28", "#7a2b26", 4),
  wonder: () => brows(6, 6) + eyes([-3, -4]) + line("M-9 31Q0 37 9 31", "#7a2b26", 4),
  focus: () => brows(-2, -2) + `<g class="blink">${line("M-26 1Q-18 9-10 1M10 1Q18 9 26 1", INK, 4)}</g>` + line("M-10 31Q0 37 11 29", "#7a2b26", 4),
  side: () => brows(3, 1) + eyes([4, 1]) + line("M-12 29Q2 41 15 26", "#7a2b26", 4),
  left: () => brows(1, 3) + eyes([-4, 1]) + line("M-15 26Q-2 41 12 29", "#7a2b26", 4)
};

// ---------- hair: [behind the body, over the face] ----------
const CAP = "M-48 0C-56-46-34-74 2-74C40-74 56-44 48 0C46-14 42-22 36-30";
const HAIR = {
  side: c => ["", fill(CAP + "C18-24-8-30-22-44C-26-30-42-24-48 0Z", c)],
  curly: c => ["", [[-38, -34, 17], [-22, -54, 18], [2, -61, 19], [25, -53, 18], [40, -32, 16], [-46, -14, 10], [47, -13, 10], [-8, -42, 15], [16, -42, 14]].map(p => dot(...p, c)).join("")],
  quiff: c => ["", fill("M-47-2C-54-34-46-54-34-60C-24-84 32-88 44-58C54-46 52-22 47-2C45-18 42-26 37-33C16-28-16-28-36-34C-42-26-45-16-47-2Z", c)],
  long: c => [fill("M-52-10C-60-86 60-86 52-10C54 40 66 84 58 132L-58 132C-66 84-54 40-52-10Z", c), fill("M-47 8C-54-46-34-72 0-72C34-72 54-46 47 8C44-20 30-38 4-46C-14-36-42-26-47 8Z", c)],
  wavy: c => [fill("M-52-10C-62-88 62-88 52-10C50 14 72 30 62 56C76 78 66 104 50 112L-50 112C-66 104-76 78-62 56C-72 30-50 14-52-10Z", c), fill("M-47 6C-56-46-34-72 0-72C36-72 56-44 47 6C44-18 36-32 22-44C2-26-36-24-47 6Z", c)],
  bob: c => [fill("M-54-8C-62-88 62-88 54-8C58 16 60 34 54 52L-54 52C-60 34-58 16-54-8Z", c), fill("M-47 4C-54-46-34-72 0-72C34-72 54-46 47 4C46-10 42-20 38-26L-38-26C-42-20-46-10-47 4Z", c)],
  bun: c => [dot(0, -80, 23, c), fill("M-47 2C-56-46-34-73 0-73C34-73 56-46 47 2C44-24 26-40 0-46C-26-40-44-24-47 2Z", c)],
  braid: c => ["", fill("M-47 2C-56-46-34-73 0-73C34-73 56-46 47 2C44-24 26-40 0-46C-26-40-44-24-47 2Z", c), [0, 1, 2, 3, 4].map(i => `<ellipse cx="${-46 + i * 1.5}" cy="${44 + i * 22}" rx="${13 - i}" ry="14" fill="${i % 2 ? dark(c, 1.35) : c}"/>`).join("") + fill("M-47 152L-33 152L-36 172L-46 172Z", c) + `<rect x="-48" y="146" width="17" height="8" rx="4" fill="${RUST}"/>`],
  pony: c => [fill("M20-66C70-84 88-30 74 26C70 48 58 54 54 40C62 0 52-30 20-40Z", c), fill("M-47 2C-56-46-34-73 0-73C34-73 56-46 47 2C44-24 32-38 14-46C-10-34-40-30-47 2Z", c)],
  turban: (c, t) => ["", fill("M-50-14C-66-54-40-92 4-90C48-90 64-52 50-14C36-30 16-37 2-38C-16-37-36-30-50-14Z", t) + line("M-50-26C-24-62 10-72 46-70M-44-46C-20-72 4-80 26-84M50-26C30-52 14-58-6-62", dark(t, .82), 3)],
  hijab: (c, t) => [fill("M-60-6C-68-92 68-92 60-6C62 40 74 84 70 118L-70 118C-74 84-62 40-60-6Z", t), `<path fill-rule="evenodd" d="M-58-6C-66-90 66-90 58-6C60 40 50 84 30 96L-30 96C-50 84-60 40-58-6ZM-40-8C-40 26-22 52 0 52C22 52 40 26 40-8C40-44 22-50 0-50C-22-50-40-44-40-8Z" fill="${t}"/>` + line("M-36 50C-16 74 18 78 44 62", dark(t, .82), 3)]
};
const BEARD = c => `<path fill-rule="evenodd" d="M-45-4C-42 6-38 12-32 15C-20 20-14 18 0 18C14 18 20 20 32 15C38 12 42 6 45-4C46 38 24 65 0 65C-24 65-46 38-45-4ZM-19 27Q0 20 19 27Q18 48 0 48Q-18 48-19 27Z" fill="${c}"/>`;
const STUBBLE = c => fill("M-16 22Q0 13 16 22Q0 19-16 22Z", c);

// ---------- clothes ----------
const BODY = "M-86 330L-86 142C-86 106-52 96-24 86L24 86C52 96 86 106 86 142L86 330Z";
const WEAR = {
  kurta: (a, b) => fill(BODY, a) + fill("M-26 82Q0 102 26 82L30 96Q0 118-30 96Z", dark(a, .86)) + fill("M-9 104L9 104L9 206L-9 206Z", b) + [122, 146, 170, 194].map(y => dot(0, y, 3, dark(b, .6))).join(""),
  kurti: (a, b) => fill(BODY, a) + fill("M-30 88Q0 134 30 88L40 94Q0 158-40 94Z", b) + [-26, -13, 0, 13, 26].map((x, i) => dot(x, 128 + (2 - Math.abs(i - 2)) * 9, 2.6, CREAM)).join(""),
  shirt: (a, b) => fill(BODY, a) + line("M0 112L0 330", dark(a, .84), 3) + fill("M-26 82L0 112L-22 128L-38 92Z", dark(a, 1.08 > 1 ? .92 : 1)) + fill("M26 82L0 112L22 128L38 92Z", dark(a, .92)) + [140, 170, 200].map(y => dot(0, y, 3, dark(a, .6))).join(""),
  tee: (a, b) => fill(BODY, a) + fill("M-30 88Q0 120 30 88L36 92Q0 132-36 92Z", dark(a, .84)) + fill("M-86 176L86 176L86 200L-86 200Z", b),
  hoodie: (a, b) => fill("M-50 98C-46 66 46 66 50 98C34 124-34 124-50 98Z", dark(a, .8)) + fill(BODY, a) + fill("M-30 86Q0 126 30 86L46 94Q0 154-46 94Z", dark(a, .86)) + line("M-14 124L-16 160M14 124L16 156", CREAM, 4),
  blazer: (a, b) => fill(BODY, b) + fill("M-24 86L-8 172L-8 330L-86 330L-86 142C-86 106-52 96-24 86ZM24 86L8 172L8 330L86 330L86 142C86 106 52 96 24 86Z", a) + fill("M-26 85L-6 176L-34 140L-26 132L-44 122L-42 92ZM26 85L6 176L34 140L26 132L44 122L42 92Z", dark(a, .8)),
  jacket: (a, b) => fill(BODY, b) + fill("M-30 88Q0 118 30 88L36 92Q0 128-36 92Z", dark(b, .88)) + fill("M-34 90L-26 330L-86 330L-86 142C-86 110-60 100-34 90ZM34 90L26 330L86 330L86 142C86 110 60 100 34 90Z", a) + line("M-32 100L-26 330M32 100L26 330", dark(a, .8), 5)
};
const dupatta = c => fill("M-60 98C-36 88-24 86-20 90C4 150 40 210 90 250L90 330L52 330C0 250-46 170-60 98Z", c) + line("M-40 96C-18 164 24 232 72 286", dark(c, .84), 3) + line("M-28 92C-6 156 36 216 86 262", GOLD, 3, 'stroke-dasharray="1 9"');

// ---------- hands and arms ----------
const HAND = {
  open: ([s, d]) => [[-11, -27, -10], [-4, -32, -3], [4, -31, 4], [11, -25, 11]].map(([x, y]) => line(`M${x * .8}-4L${x} ${y}`, s, 8.5)).join("") + line("M10 6L21-8", s, 9) + `<rect x="-14" y="-12" width="28" height="28" rx="11" fill="${s}"/>` + line("M-7 2Q0 7 8 1", d, 2),
  fist: ([s, d]) => `<rect x="-15" y="-15" width="30" height="30" rx="12" fill="${s}"/>` + line("M-7-14L-7-5M0-15L0-6M7-14L7-5", d, 2.2),
  point: ([s, d]) => line("M-6-8L-7-36", s, 9.5) + `<rect x="-15" y="-14" width="30" height="29" rx="12" fill="${s}"/>` + line("M2-13L2-5M8-12L8-5", d, 2.2),
  thumb: ([s, d]) => line("M-7-6L-8-30", s, 11) + `<rect x="-15" y="-14" width="31" height="30" rx="11" fill="${s}"/>` + line("M4-6L15-6M4 1L15 1M4 8L14 8", d, 2.2),
  none: () => ""
};
// An arm: [side (-1 left of the picture, 1 right), elbow x, y, hand x, y, hand shape, hand turn, thing held, sway]
function arm(p, [side, ex, ey, hx, hy, hand = "fist", turn = 0, held = "", sway]) {
  const long = p.long !== false, sx = side * 64, c = p.sleeve || p.a, s = SKIN[p.skin];
  const wx = hx - (hx - ex) * .16, wy = hy - (hy - ey) * .16;
  const a = long
    ? line(`M${sx} 122L${ex} ${ey}L${wx} ${wy}`, dark(c, .8), 40) + line(`M${wx} ${wy}L${hx} ${hy}`, s[0], 21) + line(`M${sx} 122L${ex} ${ey}L${wx} ${wy}`, c, 35)
    : line(`M${sx} 122L${ex} ${ey}L${hx} ${hy}`, s[1], 28) + line(`M${ex} ${ey}L${hx} ${hy}`, s[0], 24) + line(`M${sx} 122L${ex} ${ey}`, dark(c, .8), 41) + line(`M${sx} 122L${ex} ${ey}`, c, 36);
  const g = a + at(hx, hy, held + HAND[hand](s), turn);
  return sway ? `<g class="sway" style="transform-origin:${sx}px 122px">${g}</g>` : g;
}

function person(p) {
  const [s, sh] = SKIN[p.skin], hc = p.hairColor || "#2b1a14", [back = "", front = "", over = ""] = HAIR[p.hair](hc, p.cloth || RUST);
  const fem = ["long", "wavy", "bob", "bun", "braid", "pony"].includes(p.hair);
  const head = `<g transform="rotate(${p.tilt || 0} 0 60)"><g class="bob" style="animation-delay:-${(p.x % 7) * .6}s">
      ${p.hair === "hijab" ? "" : dot(-45, 4, 9, sh) + dot(45, 4, 9, sh)}
      ${fill(FACE, s)}<ellipse cx="-29" cy="19" rx="9" ry="6" fill="${RUST}" opacity=".2"/><ellipse cx="29" cy="19" rx="9" ry="6" fill="${RUST}" opacity=".2"/>
      ${p.beard ? BEARD(hc) : ""}${p.tache ? STUBBLE(hc) : ""}
      ${line("M2 6Q8 15 0 17", sh, 3)}${MOODS[p.face]()}
      ${p.bindi ? dot(0, -25, 3.2, "#a11d2b") : ""}${front}
      ${p.glasses ? `<g fill="#fff" fill-opacity=".14" stroke="${p.glasses === true ? INK : p.glasses}" stroke-width="3.5"><rect x="-33" y="-13" width="28" height="26" rx="10"/><rect x="5" y="-13" width="28" height="26" rx="10"/><path d="M-5-2Q0-5 5-2M-33-4L-44-6M33-4L44-6" fill="none"/></g>` : ""}
      ${fem && p.hair !== "bob" ? [-46, 46].map(x => dot(x, 15, 4, GOLD) + fill(`M${x - 7} 28Q${x} 12 ${x + 7} 28Z`, GOLD)).join("") : ""}
      ${p.phones ? line("M-50-2C-54-84 54-84 50-2", p.phones, 7) + `<rect x="-60" y="-16" width="17" height="34" rx="8" fill="${p.phones}"/><rect x="43" y="-16" width="17" height="34" rx="8" fill="${p.phones}"/>` : ""}
    </g></g>`;
  const neck = fill("M-18 40L18 40L20 88Q0 108-20 88Z", s) + fill("M-18 46Q0 72 18 46L18 60Q0 80-18 60Z", sh);
  const hood = p.wear === "hoodie" ? fill("M-54 100C-52 60 52 60 54 100Z", dark(p.a, .7)) : "";
  return at(p.x, p.y, (p.behind || []).map(a => arm(p, a)).join("") + `<g transform="rotate(${p.tilt || 0} 0 60)">${back}</g>` + hood + WEAR[p.wear](p.a, p.b || CREAM) + neck + (p.dupatta ? dupatta(p.dupatta) : "") + head + over + (p.arms || []).map(a => arm(p, a)).join("") + (p.front || ""), 0, p.k || 1);
}

// ---------- things to hold ----------
const PROP = {
  phone: (c = INK) => `<rect x="-17" y="-52" width="34" height="62" rx="7" fill="${c}"/><rect x="-13" y="-47" width="26" height="50" rx="3" fill="${CREAM}"/>`,
  phoneBack: `<rect x="-17" y="-46" width="34" height="62" rx="7" fill="${INK}"/>${dot(-8, -37, 4, "#7d9488")}${dot(-8, -26, 4, "#7d9488")}`,
  book: c => `<rect x="-46" y="-66" width="92" height="68" rx="5" fill="${c}"/><path d="M0-66L0 2" stroke="${dark(c, .75)}" stroke-width="5"/><path d="M-34-48L-12-48M12-48L34-48" stroke="${CREAM}" stroke-width="4"/>`,
  laptop: `<rect x="-66" y="-84" width="132" height="86" rx="8" fill="#40544b"/>${fill("M0-55C9-44 13-38 13-31A13 13 0 0 1-13-31C-13-38-9-44 0-55Z", GOLD)}<rect x="-76" y="0" width="152" height="10" rx="5" fill="#2c3d35"/>`,
  sheet: `<rect x="-36" y="-74" width="72" height="92" rx="5" fill="#fff"/>${line("M-22-52L22-52M-22-36L22-36M-22-20L8-20", "#9db3a7", 5)}`,
  ticks: `<rect x="-40" y="-86" width="80" height="104" rx="7" fill="#8a5a34"/><rect x="-33" y="-76" width="66" height="88" rx="3" fill="#fff"/><rect x="-15" y="-92" width="30" height="14" rx="5" fill="${INK}"/>${[-58, -36, -14].map(y => line(`M-24 ${y}L-18 ${y + 6}L-9 ${y - 6}`, TEAL, 5) + line(`M2 ${y}L23 ${y}`, "#9db3a7", 5)).join("")}`,
  award: `<rect x="-54" y="-74" width="108" height="76" rx="6" fill="#fff" stroke="${GOLD}" stroke-width="6"/>${line("M-28-52L28-52M-34-38L34-38", "#9db3a7", 5)}${fill("M20-24L30 6L40-24Z", RUST)}${dot(30, -20, 12, GOLD)}`,
  box: `<rect x="-62" y="-78" width="124" height="92" rx="5" fill="#c99257"/><rect x="-12" y="-78" width="24" height="34" fill="#a87440"/>${line("M26-6L46-6M26-18L46-18", "#8b5c2f", 5)}`,
  horn: `<g transform="rotate(-14)">${fill("M-8-14L56-44L56 34L-8 8Z", RUST)}${fill("M-30-14L-6-15L-6 9L-30 8Z", CREAM)}<ellipse cx="56" cy="-5" rx="10" ry="40" fill="${dark(RUST, .7)}"/></g>`,
  lens: `${line("M0 0L0-30", "#8a5a34", 11)}<circle cx="0" cy="-60" r="29" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="8"/>`,
  tablet: `<rect x="-58" y="-80" width="116" height="84" rx="9" fill="${INK}"/><rect x="-50" y="-72" width="100" height="68" rx="3" fill="${CREAM}"/>${[[-38, 18], [-18, 30], [2, 26], [22, 46]].map(([x, h]) => `<rect x="${x}" y="${-10 - h}" width="13" height="${h}" rx="2" fill="${x > 20 ? GOLD : TEAL}"/>`).join("")}`,
  calc: `<rect x="-28" y="-72" width="56" height="78" rx="8" fill="${INK}"/><rect x="-20" y="-64" width="40" height="18" rx="3" fill="#bfe0cd"/>${[-36, -22, -8].map(y => [-14, 0, 14].map(x => `<rect x="${x - 5}" y="${y - 4}" width="10" height="8" rx="2" fill="${x > 10 ? GOLD : CREAM}"/>`).join("")).join("")}`,
  pen: line("M-6 12L10-30", GOLD, 6),
  bag: `${line("M-16-2C-16-26 16-26 16-2", dark(RUST, .75), 5)}${fill("M-30-4L30-4L35 60L-35 60Z", RUST)}${line("M-9 16L9 16M-9 25L9 25M-7 16C6 16 6 34-7 34L6 46", CREAM, 4)}`
};
const rupee = (r = 26) => dot(0, 0, r, GOLD, `stroke="${dark(GOLD, .75)}" stroke-width="4"`) + line("M-9-11L10-11M-9-3L10-3M-8-11C5-11 5 4-8 4L5 15", "#6d4a06", 4);
const say = (inner, c = CREAM, flip = 1) => fill(`M-44-30Q-44-44-30-44L30-44Q44-44 44-30L44 2Q44 16 30 16L${flip * 4} 16L${flip * -14} 34L${flip * -14} 16L-30 16Q-44 16-44 2Z`, c) + `<g transform="translate(0 -14)">${inner}</g>`;
const cloud = inner => dot(-20, 48, 7, CREAM) + dot(-8, 34, 10, CREAM) + dot(-26, 4, 24, CREAM) + dot(0, -14, 30, CREAM) + dot(28, 0, 25, CREAM) + dot(4, 12, 24, CREAM) + inner;
const ICON = {
  ask: line("M-9-9C-9-24 13-22 11-7C10 1 0 1 0 9", RUST, 6) + dot(0, 19, 4, RUST),
  heart: fill("M0 16C-34-6-18-26 0-11C18-26 34-6 0 16Z", RUST),
  bars: [[-18, 14], [-4, 24], [10, 34]].map(([x, h]) => `<rect x="${x}" y="${16 - h}" width="10" height="${h}" rx="2" fill="${TEAL}"/>`).join(""),
  people: dot(-11, -8, 7, TEAL) + dot(11, -8, 7, RUST) + fill("M-24 14Q-24 1-11 1Q2 1 2 14Z", TEAL) + fill("M-2 14Q-2 1 11 1Q24 1 24 14Z", RUST),
  bulb: dot(0, -6, 14, GOLD) + `<rect x="-6" y="8" width="12" height="10" rx="3" fill="${INK}"/>`,
  dots: dot(-16, 0, 5, TEAL) + dot(0, 0, 5, TEAL) + dot(16, 0, 5, TEAL),
  tick: line("M-13 0L-4 10L14-11", TEAL, 7),
  rupee: at(0, -2, rupee(17), 0, 1)
};
const drop = fill("M0-26C14-8 20 0 20 11A20 20 0 0 1-20 11C-20 0-14-8 0-26Z", CREAM) + line("M-9 12Q-7 20 1 22", GOLD, 4);
const star = fill("M0-16L4-4L16 0L4 4L0 16L-4 4L-16 0L-4-4Z", CREAM);
const bits = [[-300, 40, RUST], [-250, -70, CREAM], [-170, -140, TEAL], [-60, -178, RUST], [70, -172, CREAM], [170, -140, TEAL], [255, -76, RUST], [300, 30, CREAM]];
const confetti = bits.map(([x, y, c], i) => `<g class="float" style="animation-delay:-${i * .5}s">${at(340 + x, 215 + y, `<rect x="-6" y="-9" width="12" height="18" rx="3" fill="${c}"/>`, i * 37)}</g>`).join("");

// ---------- the people ----------
const WHO = {
  asha: { skin: "b", hair: "braid", wear: "kurti", a: RUST, b: GOLD, dupatta: CREAM, bindi: true },
  kabir: { skin: "c", hair: "curly", wear: "hoodie", a: LEAF },
  meera: { skin: "d", hair: "wavy", wear: "jacket", a: PLUM, b: CREAM },
  gurpreet: { skin: "b", hair: "turban", beard: true, wear: "shirt", a: CREAM, cloth: RUST },
  zoya: { skin: "a", hair: "hijab", wear: "kurti", a: TEAL, b: CREAM, cloth: "#d9a08c" },
  arjun: { skin: "d", hair: "quiff", wear: "tee", a: TEAL, b: CREAM, long: false },
  nila: { skin: "c", hair: "bob", wear: "shirt", a: "#f0c9a8", glasses: true },
  dev: { skin: "a", hair: "side", wear: "kurta", a: "#d9793f", b: CREAM, tache: true },
  tara: { skin: "b", hair: "bun", wear: "blazer", a: "#2f6b57", b: CREAM },
  rohan: { skin: "c", hair: "side", wear: "blazer", a: "#5b3b2e", b: CREAM, glasses: true, beard: true },
  lin: { skin: "a", hair: "pony", wear: "tee", a: PLUM, b: GOLD, long: false }
};
const who = (name, x, y, face, more = {}) => person({ ...WHO[name], x, y, face, ...more });
const float = (x, y, inner, i = 0, k = 1) => `<g class="float" style="animation-delay:-${i}s">${at(x, y, inner, 0, k)}</g>`;

// ---------- the scenes ----------
const SCENES = {
  "wondering": [
    who("tara", 245, 200, "wonder", { tilt: -5 }), who("dev", 440, 196, "think", { tilt: 5, arms: [[1, 104, 214, 30, 74, "fist", -20]] }),
    who("kabir", 115, 246, "think", { tilt: 4, arms: [[1, 104, 212, 28, 72, "point", -14]] }), who("asha", 570, 246, "wonder", { tilt: -4 }), who("arjun", 342, 256, "wow", { arms: [[-1, -112, 208, -100, 128, "open", -14], [1, 112, 208, 100, 128, "open", 14]] }),
    float(120, 82, cloud(ICON.bars), 0), float(338, 74, cloud(ICON.ask), 1.2), float(560, 78, cloud(ICON.people), 2.2)],
  "cheering": [
    confetti,
    who("tara", 235, 208, "laugh", { tilt: -4, behind: [[-1, -104, 46, -76, -66, "open", -14, "", 1]] }), who("gurpreet", 452, 204, "laugh", { tilt: 5, behind: [[1, 108, 44, 86, -66, "fist", 10, "", 1]] }),
    who("arjun", 128, 256, "joy", { tilt: -6, behind: [[-1, -92, 60, -62, -62, "fist", -8, "", 1]] }), who("lin", 562, 256, "laugh", { tilt: 6, behind: [[1, 96, 66, 62, -56, "open", 12, "", 1]] }),
    who("asha", 342, 262, "joy", { arms: [[-1, -96, 190, -52, 150, "fist", 10], [1, 96, 190, 52, 150, "fist", -10, at(-40, 26, PROP.award, 10)]] })],
  "sales": [
    who("rohan", 250, 200, "side", { tilt: 4 }), who("zoya", 440, 204, "warm", { tilt: -4 }),
    who("lin", 118, 246, "joy", { arms: [[-1, -88, 208, -52, 112, "fist", 0, at(0, 0, PROP.bag, 0, .95)]] }), who("dev", 572, 248, "laugh", { arms: [[1, 98, 200, 62, 112, "thumb", 4, "", 1]] }),
    who("meera", 344, 256, "smile", { tilt: -5, arms: [[1, 108, 196, 62, 26, "fist", 12, PROP.phoneBack]] }),
    float(196, 66, say(ICON.rupee, CREAM, -1), 0, .95), float(492, 64, say(ICON.tick), 1.4, .95)],
  "marketing": [
    who("kabir", 245, 204, "wow", { tilt: -4 }), who("nila", 445, 202, "joy", { tilt: 4 }),
    who("asha", 116, 250, "laugh", { arms: [[-1, -100, 196, -66, 122, "open", -12, "", 1]] }),
    who("gurpreet", 572, 250, "smile", { arms: [[1, 94, 204, 50, 164, "fist", -8, PROP.sheet]] }),
    who("lin", 338, 260, "joy", { tilt: 5, arms: [[1, 100, 190, 74, 96, "fist", 0, PROP.horn, 1]] }),
    float(170, 80, say(ICON.heart), 0, .95), float(350, 66, say(ICON.bulb), 1, .95), float(566, 82, say(ICON.heart, CREAM, -1), 2, .95)],
  "digital": [
    who("zoya", 240, 204, "laugh", { tilt: 6 }), who("arjun", 448, 200, "joy", { tilt: -6 }),
    who("meera", 116, 250, "side", { arms: [[1, 92, 204, 46, 160, "fist", 0, PROP.phoneBack]] }), who("rohan", 574, 250, "left", { arms: [[-1, -92, 204, -50, 166, "fist", 0, PROP.phoneBack], [1, 98, 200, 62, 112, "thumb", 6]] }),
    who("kabir", 344, 256, "focus", { arms: [[-1, -92, 192, -60, 186, "none"], [1, 92, 192, 60, 186, "none"]], front: at(0, 178, PROP.laptop) + at(-62, 172, HAND.fist(SKIN.c)) + at(62, 172, HAND.fist(SKIN.c)) }),
    float(176, 78, say(ICON.heart, CREAM, -1), 0, .95), float(346, 78, star, .7, 1.5), float(514, 74, say(ICON.bars), 1.6, .95)],
  "finance": [
    who("gurpreet", 242, 202, "side", { tilt: 4 }), who("nila", 446, 202, "wow", { tilt: -4 }),
    who("dev", 116, 250, "focus", { arms: [[1, 92, 202, 40, 160, "fist", 0, PROP.calc]] }), who("lin", 574, 250, "joy", { arms: [[1, 96, 196, 66, 112, "point", 8, "", 1]] }),
    who("tara", 344, 256, "smile", { tilt: -3, arms: [[-1, -96, 200, -48, 178, "fist", 0], [1, 96, 200, 48, 178, "fist", 0, at(-48, 0, PROP.tablet)]] }),
    float(150, 92, rupee(), 0), float(346, 74, rupee(), 1.1, .9), float(546, 88, say(ICON.bars, CREAM, -1), 2, .95)],
  "hr": [
    who("rohan", 242, 202, "warm", { tilt: 6 }), who("asha", 448, 202, "warm", { tilt: -6 }),
    who("zoya", 116, 250, "smile", { tilt: 5, arms: [[1, 92, 206, 22, 156, "open", -70]] }), who("kabir", 574, 250, "laugh", { tilt: -5, arms: [[1, 102, 204, 84, 122, "open", 14, "", 1]] }),
    who("nila", 344, 256, "side", { tilt: 4, arms: [[-1, -92, 200, -40, 164, "fist", 0, PROP.sheet], [1, 92, 206, 34, 176, "fist", -30, PROP.pen]] }),
    float(174, 76, say(ICON.heart), 0, .95), float(346, 70, say(ICON.people), 1.2, .95), float(520, 76, say(ICON.dots, CREAM, -1), 2.2, .95)],
  "operations": [
    who("meera", 242, 202, "smile", { tilt: 4 }), who("dev", 448, 202, "side", { tilt: 4 }),
    who("nila", 114, 250, "focus", { tilt: 4, arms: [[-1, -92, 204, -38, 176, "fist", 0, PROP.ticks], [1, 92, 206, 20, 168, "fist", -30, PROP.pen]] }), who("zoya", 576, 250, "joy", { arms: [[1, 98, 200, 62, 112, "thumb", 4, "", 1]] }),
    who("gurpreet", 344, 252, "laugh", { arms: [[-1, -100, 196, -66, 186, "none"], [1, 100, 196, 66, 186, "none"]], front: at(0, 196, PROP.box) + at(-64, 182, HAND.fist(SKIN.b)) + at(64, 182, HAND.fist(SKIN.b)) }),
    float(180, 74, say(ICON.tick), 0, .95), float(522, 74, say(ICON.tick, CREAM, -1), 1.4, .95)],
  "analytics": [
    who("tara", 242, 202, "think", { tilt: -4 }), who("kabir", 448, 202, "wow", { tilt: 4 }),
    who("arjun", 116, 250, "wonder", { arms: [[1, 104, 212, 28, 74, "fist", -16]] }), who("asha", 574, 250, "joy", { arms: [[1, 96, 196, 66, 112, "point", 8, "", 1]] }),
    who("rohan", 342, 256, "side", { tilt: 5, arms: [[1, 104, 200, 84, 96, "fist", 10, PROP.lens, 1]] }),
    float(172, 80, cloud(ICON.ask), 0), float(560, 82, say(ICON.bars, CREAM, -1), 1.2), float(330, 70, star, .5, 1.4)],
  "learning": [
    who("gurpreet", 242, 202, "side", { tilt: 4 }), who("meera", 448, 202, "joy", { tilt: 5, behind: [[1, 104, 60, 78, -52, "open", 8, "", 1]] }),
    who("lin", 114, 250, "focus", { phones: GOLD, tilt: 4, arms: [[-1, -92, 206, -34, 182, "fist", 0], [1, 92, 206, 34, 182, "fist", 0, at(-34, -6, PROP.book(TEAL))]] }), who("dev", 576, 250, "think", { tilt: -4, arms: [[-1, -98, 210, -26, 74, "fist", 16]] }),
    who("zoya", 344, 256, "warm", { arms: [[-1, -92, 192, -60, 186, "none"], [1, 92, 192, 60, 186, "none"]], front: at(0, 178, PROP.laptop) + at(-62, 172, HAND.fist(SKIN.a)) + at(62, 172, HAND.fist(SKIN.a)) }),
    float(176, 80, say(ICON.bulb), 0, .95), float(346, 76, star, 1, 1.5)],
  "aha": [
    who("rohan", 242, 202, "think", { tilt: 5 }), who("asha", 448, 202, "warm", { tilt: -5 }),
    who("nila", 114, 250, "focus", { tilt: 4, arms: [[-1, -92, 206, -34, 182, "fist", 0], [1, 92, 206, 34, 182, "fist", 0, at(-34, -6, PROP.book(RUST))]] }), who("kabir", 576, 250, "warm", { phones: CREAM, tilt: 5, arms: [[1, 104, 206, 40, 164, "fist", 0, PROP.phoneBack]] }),
    who("tara", 342, 256, "joy", { tilt: -3, arms: [[1, 104, 184, 84, 78, "point", 6, "", 1]] }),
    float(172, 82, cloud(ICON.ask), 0), float(346, 70, drop, 1, 1.1), float(538, 78, say(ICON.bulb), 1.9, .95)],
  "ready": [
    who("zoya", 240, 202, "joy", { tilt: -4 }), who("arjun", 448, 202, "laugh", { tilt: 5 }),
    who("dev", 114, 250, "warm", { arms: [[-1, -98, 200, -62, 112, "thumb", -4, "", 1]] }), who("meera", 576, 250, "laugh", { tilt: 5, arms: [[1, 102, 204, 84, 122, "open", 14, "", 1]] }),
    who("gurpreet", 344, 256, "joy", { arms: [[-1, -92, 206, -34, 184, "fist", 0], [1, 92, 206, 34, 184, "fist", 0, at(-34, -6, PROP.book(TEAL))]] }),
    float(176, 78, star, 0, 1.5), float(346, 70, drop, 1.1, 1.1), float(524, 76, star, 2, 1.5)],
  "asking": [
    who("nila", 242, 206, "wonder", { tilt: -4, behind: [[-1, -104, 58, -78, -56, "open", -8, "", 1]] }), who("dev", 448, 204, "side", { tilt: 4 }),
    who("asha", 114, 252, "think", { tilt: 4, arms: [[1, 104, 212, 28, 74, "point", -14]] }), who("lin", 560, 250, "joy", { behind: [[1, 100, 62, 74, -54, "open", 10, "", 1]] }),
    who("kabir", 344, 256, "wow", { arms: [[-1, -112, 208, -100, 130, "open", -14], [1, 112, 208, 100, 130, "open", 14]] }),
    float(346, 72, say(ICON.ask), 0, 1.05), float(500, 74, cloud(ICON.dots), 1.3, .85)]
};

const STYLE = `<style>.bob,.float{animation:bob 4s ease-in-out infinite}.sway{animation:sway 2.4s ease-in-out infinite}.blink{animation:blink 4.6s infinite;transform-origin:0 0}.float{animation-duration:5s}
@keyframes bob{50%{transform:translateY(-4px)}}@keyframes sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(3.5deg)}}@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>`;
// These stand on a pale page, where the cream bubbles and stars would vanish.
const PALE = { sales: 1, learning: 1, asking: 1, cheering: 1 };
const tint = (name, part) => PALE[name] && part.startsWith('<g class="float"') ? part.replaceAll(CREAM, "#c9ddd0") : part;
fs.mkdirSync(OUT, { recursive: true });
for (const [name, parts] of Object.entries(SCENES)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 0 ${W + 28} ${H}" width="${W + 28}" height="${H}">${STYLE}<ellipse cx="${W / 2}" cy="${H + 20}" rx="322" ry="372" fill="${GOLD}"/>${parts.map(p => tint(name, p)).join("")}</svg>`;
  fs.writeFileSync(path.join(OUT, name + ".svg"), svg.replace(/>\s+</g, "><").replace(/(\d\.\d)00\b/g, "$1"));
}
console.log(Object.keys(SCENES).join(" "));
