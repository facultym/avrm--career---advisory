/* ProvenPath — the trail: a night-to-sunrise landscape drawn on a canvas.
   A walker moves along it as the learner answers. Used by the assessment, the sign-up step and the fit report.
   It only draws while something is moving, so it costs nothing while the learner is reading. */
(function () {
const WORLD = 6000;                       // length of the whole trail, in scene units
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = t => Math.max(0, Math.min(1, t));
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join()})`; };
const smooth = (x, seed) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed), hash(i + 1 + seed), u); };

// Far to near: how fast it slides past, how high it sits, how tall and how wide its hills are, its colour at night and at sunrise.
const RIDGES = [
  { speed: .05, base: 74, tall: 150, wide: 210, seed: 11, night: "#123c30", dawn: "#8a8a55" },
  { speed: .12, base: 46, tall: 112, wide: 165, seed: 47, night: "#0f3429", dawn: "#4f6f4c" },
  { speed: .26, base: 14, tall: 82, wide: 120, seed: 83, night: "#0b2a21", dawn: "#2b5641" }
];
const ground = x => 20 * Math.sin(x / 173) + 11 * Math.sin(x / 71 + 1.3) + 5 * Math.sin(x / 31);

window.PPScene = function (canvas, options) {
  const ctx = canvas.getContext("2d");
  // p: distance walked, 0 to 1. x, y: where the walker stands, as a share of the canvas. burst: light spreading from a lantern.
  const now = { p: 0, x: .3, y: .7, burst: 0, ...options };
  const lamps = (options && options.lamps) || [];
  let W = 0, H = 0, S = 1, frame = 0, tweens = {}, queued = false;

  function size() {
    const r = canvas.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    if (!r.width || !r.height) return;
    W = r.width; H = r.height; S = Math.max(.8, Math.min(1.35, Math.min(H / 760, W / 420)));
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0); draw();
  }
  function hills(r, light, gy, cam) {
    const base = gy - r.base * S, col = mix(r.night, r.dawn, light);
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let sx = 0; sx <= W + 6; sx += 6) {
      const x = (sx / S + cam * r.speed) / r.wide;
      const h = (smooth(x, r.seed) * .72 + smooth(x * 2.7, r.seed + 5) * .22 + smooth(x * 7, r.seed + 9) * .06) * r.tall;
      ctx.lineTo(sx, base - h * S);
    }
    ctx.lineTo(W + 6, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    // Mist settles in the valley in front of each ridge.
    const m = ctx.createLinearGradient(0, base - 34 * S, 0, base + 46 * S);
    m.addColorStop(0, "rgba(240,205,130,0)"); m.addColorStop(1, `rgba(240,205,130,${.05 + light * .2})`);
    ctx.fillStyle = m; ctx.fillRect(0, base - 34 * S, W, 80 * S);
  }
  function pine(x, y, h, col) {
    ctx.fillStyle = col; ctx.beginPath();
    for (let k = 0; k < 3; k++) { const top = y - h * (1 - k * .24), low = y - h * (.5 - k * .2), w = h * (.15 + k * .055); ctx.moveTo(x, top); ctx.lineTo(x + w, low); ctx.lineTo(x - w, low); }
    ctx.rect(x - h * .02, y - h * .12, h * .04, h * .14); ctx.fill();
  }
  function lamp(x, y, lit) {
    ctx.strokeStyle = lit ? "#caa04a" : "#5f7d6c"; ctx.lineWidth = 2.2 * S; ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x, y - 46 * S); ctx.lineTo(x + 11 * S, y - 46 * S); ctx.lineTo(x + 11 * S, y - 41 * S); ctx.stroke();
    if (lit) {
      const g = ctx.createRadialGradient(x + 11 * S, y - 34 * S, 0, x + 11 * S, y - 34 * S, 58 * S);
      g.addColorStop(0, "rgba(255,208,106,.75)"); g.addColorStop(.25, "rgba(255,196,84,.28)"); g.addColorStop(1, "rgba(255,190,70,0)");
      ctx.fillStyle = g; ctx.fillRect(x - 50 * S, y - 96 * S, 122 * S, 122 * S);
    }
    ctx.fillStyle = lit ? "#ffe3a0" : "#1f4a3a"; ctx.beginPath(); ctx.roundRect(x + 6 * S, y - 41 * S, 10 * S, 14 * S, 2.5 * S); ctx.fill(); ctx.lineWidth = 1.4 * S; ctx.stroke();
  }
  function walker(x, y, dist, moving) {
    const u = 1.12 * S, swing = moving ? Math.sin(dist / 7.5) : .35, bob = moving ? Math.abs(Math.cos(dist / 7.5)) * 1.6 * u : 0;
    const hip = [x, y - 17 * u - bob], neck = [x + 2 * u, y - 32 * u - bob];
    const g = ctx.createRadialGradient(x + 12 * u, y - 20 * u, 0, x + 12 * u, y - 20 * u, 40 * u);
    g.addColorStop(0, "rgba(255,214,120,.55)"); g.addColorStop(1, "rgba(255,190,70,0)"); ctx.fillStyle = g; ctx.fillRect(x - 30 * u, y - 62 * u, 84 * u, 84 * u);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const line = (col, w, ...pts) => { ctx.strokeStyle = col; ctx.lineWidth = w * u; ctx.beginPath(); pts.forEach((q, i) => ctx[i ? "lineTo" : "moveTo"](...q)); ctx.stroke(); };
    const leg = s => [hip, [x + s * 5 * u + 1.5 * u, y - 9 * u - bob / 2], [x + s * 8 * u - 1 * u, y - (s * swing < 0 && moving ? 2 * u : 0)]];
    line("#b9ab88", 3.6, ...leg(-swing)); line("#efe4c6", 3.6, ...leg(swing));
    line("#d4961a", 7.5, [hip[0] - 4.5 * u, hip[1] - 4 * u], [neck[0] - 5.5 * u, neck[1] + 4 * u]);   // backpack
    line("#fbf4df", 6.4, hip, neck);
    line("#efe4c6", 2.8, [neck[0], neck[1] + 3 * u], [x + 7 * u, y - 24 * u - bob], [x + 12 * u, y - 25 * u - bob]);
    ctx.fillStyle = "#fbf4df"; ctx.beginPath(); ctx.arc(neck[0] + 1.6 * u, neck[1] - 6 * u, 4.6 * u, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffdf94"; ctx.beginPath(); ctx.roundRect(x + 10 * u, y - 25 * u - bob, 5 * u, 7 * u, 1.5 * u); ctx.fill();
  }
  function draw() {
    if (!W) return;
    const p = now.p, light = clamp((p - .08) / .92) ** 1.35, gy = now.y * H, gx = now.x * W, cam = p * WORLD, here = ground(cam);
    const horizon = gy - 60 * S;
    const sky = ctx.createLinearGradient(0, 0, 0, Math.max(1, horizon));
    sky.addColorStop(0, mix("#06170f", "#11402f", light)); sky.addColorStop(.5, mix("#0a241a", "#2a6147", light));
    sky.addColorStop(.8, mix("#113528", "#b28a3c", light)); sky.addColorStop(1, mix("#1b4a38", "#f3bd55", light));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    if (light < .75) for (let i = 0; i < 90; i++) {
      ctx.globalAlpha = (1 - light / .75) * (.25 + hash(i + 900) * .65); ctx.fillStyle = "#fbf1d3";
      const r = .5 + hash(i + 300) * 1.1; ctx.beginPath(); ctx.arc((hash(i) * W * 1.2 - cam * .012 + W * 3) % (W * 1.2), hash(i + 60) * horizon * .8, r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The sun climbs only over the last part of the trail.
    const up = clamp((p - .35) / .65), sx = W * .7, sy = horizon + lerp(60, -118, up) * S, R = 34 * S;
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * .62);
    glow.addColorStop(0, `rgba(255,205,105,${light * .85})`); glow.addColorStop(.3, `rgba(246,180,72,${light * .32})`); glow.addColorStop(1, "rgba(240,170,60,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    if (up > 0) { ctx.fillStyle = mix("#e9a63a", "#fff0c4", up); ctx.beginPath(); ctx.arc(sx, sy, R, 0, 7); ctx.fill(); }
    RIDGES.forEach(r => hills(r, light, gy, cam));

    const dark = mix("#04110c", "#0c2f23", light), yAt = wx => gy + (here - ground(wx)) * S, at = wx => gx + (wx - cam) * S;
    const from = cam - gx / S - 60, to = cam + (W - gx) / S + 60;
    const trees = mix("#071d15", "#174434", light);
    for (let n = Math.floor(from / 34); n <= to / 34; n++) if (smooth(n / 6, 21) > .42 && hash(n + 77) > .25) { const wx = n * 34 + hash(n) * 22; pine(at(wx), yAt(wx) + 5 * S, (44 + hash(n + 5) * 58) * S, trees); }
    ctx.beginPath(); ctx.moveTo(-8, H + 8);
    for (let x = -8; x <= W + 8; x += 5) ctx.lineTo(x, yAt(cam + (x - gx) / S));
    ctx.lineTo(W + 8, H + 8); ctx.closePath(); ctx.fillStyle = dark; ctx.fill();
    // The trail: gold where they have walked, faint dashes ahead.
    const path = (a, b) => { ctx.beginPath(); for (let x = a; x <= b; x += 5) { const y = yAt(cam + (x - gx) / S) + 1; x === a ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } };
    ctx.lineCap = "round"; path(Math.max(-8, gx - cam * S), gx); ctx.strokeStyle = "#e8b547"; ctx.lineWidth = 3.4 * S; ctx.stroke();
    ctx.setLineDash([1, 9 * S]); path(gx + 8, W + 8); ctx.strokeStyle = "rgba(232,205,140,.6)"; ctx.lineWidth = 2.6 * S; ctx.stroke(); ctx.setLineDash([]);
    lamps.forEach(l => { const wx = l * WORLD + 26; if (wx > from && wx < to) lamp(at(wx), yAt(wx), p > l + .0005 || now.lit === l); });
    walker(gx, yAt(cam), cam, !!tweens.p);
    if (now.burst > 0 && now.burst < 1) {
      const bx = gx + 37 * S, by = gy - 34 * S, br = lerp(20, Math.hypot(W, H), now.burst);
      const b = ctx.createRadialGradient(bx, by, 0, bx, by, br), a = Math.sin(now.burst * Math.PI) * .5;
      b.addColorStop(0, `rgba(255,222,140,${a})`); b.addColorStop(.6, `rgba(255,200,95,${a * .45})`); b.addColorStop(1, "rgba(255,190,70,0)");
      ctx.fillStyle = b; ctx.fillRect(0, 0, W, H);
    }
  }
  function tick(t) {
    let busy = false;
    for (const k in tweens) {
      const w = tweens[k]; w.start = w.start ?? t; const f = clamp((t - w.start) / w.ms);
      now[k] = lerp(w.from, w.to, k === "p" ? ease(f) : 1 - (1 - f) ** 3);
      if (f >= 1) { delete tweens[k]; w.done(); } else busy = true;
    }
    draw(); frame = busy || Object.keys(tweens).length ? requestAnimationFrame(tick) : 0;
  }
  const drop = k => { if (tweens[k]) { tweens[k].done(); delete tweens[k]; } }; // a newer move takes over
  // Move any of p, x, y or burst to a new value. Resolves on arrival.
  function to(target, ms = 700) {
    if (still || document.hidden) { Object.keys(target).forEach(drop); Object.assign(now, target); draw(); return Promise.resolve(); }
    const all = Object.keys(target).map(k => new Promise(done => { drop(k); tweens[k] = { from: now[k], to: target[k], ms, done }; }));
    if (!frame) frame = requestAnimationFrame(tick);
    return Promise.all(all);
  }
  new ResizeObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; size(); }); } }).observe(canvas);
  size();
  return { to, now, light(l) { now.lit = l; now.burst = 0; return to({ burst: 1 }, 1300); } };
};
})();
