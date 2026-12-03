// ============================================================
//  GERYVERSE · TANDA DE PENALS (hoquei patins)
//  Tu xutes, el Gery triat fa de porter. 5 xuts.
// ============================================================
(() => {
  const GV = window.GV, GK = window.GK;
  const $ = (s) => document.querySelector(s);
  const SHOTS = 5;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const scene = $("#g-scene"), goalEl = $("#g-goal"), netEl = $("#g-net"), gkEl = $("#gk"), gkIn = $("#gk-in"),
        ball = $("#g-ball"), fx = $("#g-fx"), bubble = $("#g-bubble"), label = $("#g-label"), big = $("#g-big"),
        hint = $("#g-hint"), dots = $("#g-dots"), endEl = $("#g-end");

  let ch = null, cfg = null, L = null;     // personatge, config porter, layout
  let state = "off", shotN = 0, goals = 0, results = [], used = {}, runId = 0;

  /* ================= SONS ================= */
  function noise(dur, type, freq, vol, q = 1) {
    const ctx = GV.ctx; if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.buffer = b; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start();
  }
  function osc(freq, to, dur, type, vol) {
    const ctx = GV.ctx; if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const sfx = {
    shoot() { noise(0.12, "bandpass", 1800, 0.9, 0.8); osc(180, 60, 0.12, "sine", 0.6); },
    net() { noise(0.5, "lowpass", 900, 0.6); },
    post() { osc(1900, 1850, 0.5, "sine", 0.25); osc(2650, 2600, 0.35, "sine", 0.15); noise(0.05, "highpass", 3000, 0.4); },
    save() { osc(110, 50, 0.2, "sine", 0.8); noise(0.1, "lowpass", 600, 0.7); },
    cheer() { noise(1.6, "bandpass", 1100, 0.35, 0.4); GV.arp([523, 659, 784, 1046, 1318], 0.07, "square", 0.06); },
    sad() { GV.arp([392, 330, 262, 196], 0.12, "triangle", 0.12); },
    special() { GV.arp([880, 1175, 1568], 0.05, "square", 0.05); },
  };

  /* ================= PORTER (SVG) ================= */
  function goalieSVG(c, face) {
    const k = c.kit;
    const stick = c.stick === "katana"
      ? `<line x1="150" y1="118" x2="168" y2="222" stroke="#d9dde3" stroke-width="4" stroke-linecap="round"/>
         <line x1="146" y1="104" x2="151" y2="124" stroke="#2b0a0d" stroke-width="8" stroke-linecap="round"/>
         <line x1="141" y1="122" x2="160" y2="118" stroke="#c9a14a" stroke-width="4" stroke-linecap="round"/>`
      : c.stick === "guitar"
      ? `<line x1="150" y1="112" x2="160" y2="170" stroke="#5a3a1a" stroke-width="7" stroke-linecap="round"/>
         <ellipse cx="164" cy="196" rx="20" ry="26" fill="${k.s}" stroke="#5a3a1a" stroke-width="3"/>
         <circle cx="164" cy="192" r="6" fill="#2a1a0a"/>`
      : `<path d="M150 116 L163 210 Q165 224 148 224 L124 224" fill="none" stroke="${k.s}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `
<svg viewBox="0 0 200 232" class="gk-svg" xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id="gkface"><circle cx="100" cy="46" r="31"/></clipPath></defs>
  ${c.wings ? `<g class="gk-wing" fill="#fffdf5" stroke="#e8d9a8" stroke-width="2">
      <path d="M62 92 C20 60 2 84 6 118 C24 108 30 128 46 122 C40 112 52 104 62 112 Z"/>
      <path d="M138 92 C180 60 198 84 194 118 C176 108 170 128 154 122 C160 112 148 104 138 112 Z"/></g>` : ""}
  <g class="gk-stick">${stick}</g>
  <rect x="50" y="148" width="44" height="78" rx="13" fill="${k.p}" stroke="${k.t}" stroke-width="3"/>
  <rect x="106" y="148" width="44" height="78" rx="13" fill="${k.p}" stroke="${k.t}" stroke-width="3"/>
  <line x1="56" y1="172" x2="88" y2="172" stroke="${k.t}" stroke-width="2" opacity=".6"/>
  <line x1="112" y1="172" x2="144" y2="172" stroke="${k.t}" stroke-width="2" opacity=".6"/>
  <rect x="56" y="132" width="88" height="30" rx="9" fill="${k.j}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
  <path d="M58 80 Q100 66 142 80 L152 142 L48 142 Z" fill="${k.j}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
  <rect x="50" y="118" width="100" height="7" fill="${k.t}"/>
  <text x="100" y="112" font-size="${c.num.length > 3 ? 13 : 20}" font-family="Bungee, sans-serif" fill="${k.t}" text-anchor="middle">${c.num}</text>
  ${c.chain ? `<path d="M80 80 Q100 104 120 80" fill="none" stroke="#f5c542" stroke-width="4"/><text x="100" y="108" font-size="18" text-anchor="middle">💲</text>` : ""}
  <g class="gk-arm l"><line x1="64" y1="86" x2="34" y2="122" stroke="${k.j}" stroke-width="17" stroke-linecap="round"/>
    <text class="gk-guarda" x="30" y="142" font-size="44" text-anchor="middle">${c.guarda}</text></g>
  <g class="gk-arm r"><line x1="136" y1="86" x2="150" y2="116" stroke="${k.j}" stroke-width="17" stroke-linecap="round"/>
    <circle cx="150" cy="118" r="9" fill="${k.t}"/></g>
  <rect x="90" y="70" width="20" height="12" fill="#d9a77a"/>
  <circle cx="100" cy="46" r="35" fill="#111" stroke="${k.t}" stroke-width="3"/>
  <image href="${face}" x="69" y="15" width="62" height="62" clip-path="url(#gkface)" preserveAspectRatio="xMidYMid slice"/>
  ${c.halo ? `<ellipse class="gk-halo" cx="100" cy="6" rx="26" ry="6" fill="none" stroke="#ffd166" stroke-width="4"/>` : ""}
  ${c.bow ? `<text x="128" y="22" font-size="26" text-anchor="middle">🎀</text>` : ""}
  ${c.falcon ? `<text class="gk-falcon" x="152" y="80" font-size="26" text-anchor="middle">🦅</text>` : ""}
  <g class="gk-prop" opacity="0"><text x="100" y="98" font-size="40" text-anchor="middle" id="gk-prop">📱</text></g>
</svg>`;
  }

  /* ================= LAYOUT ================= */
  function layout() {
    const W = scene.clientWidth, H = scene.clientHeight;
    const gW = Math.min(W * 0.84, H * 0.7), gH = gW * 0.6;
    const cx = W / 2, gT = H * 0.28, gB = gT + gH, gL = cx - gW / 2;
    const bx = cx, by = H * 0.8, br = Math.max(14, W * 0.042);
    L = { W, H, gW, gH, cx, gT, gB, gL, bx, by, br };

    Object.assign(goalEl.style, { left: gL + "px", top: gT + "px", width: gW + "px", height: gH + "px" });
    const gkW = gH * 1.02, gkH = gkW * 1.16;
    Object.assign(gkEl.style, { width: gkW + "px", height: gkH + "px", left: cx - gkW / 2 + "px", top: gB - gkH + gkH * 0.03 + "px" });
    Object.assign(ball.style, { width: br * 2 + "px", height: br * 2 + "px", fontSize: br * 1.6 + "px" });
    $(".g-banner").style.top = gT - gH * 0.42 + "px";

    // terra de la pista amb línies (perspectiva feta a mà)
    const fY = gB - gH * 0.18, aw1 = gW * 1.05, aw2 = gW * 1.75, ay2 = gB + (H - gB) * 0.62;
    $("#g-floor").setAttribute("viewBox", `0 0 ${W} ${H}`);
    $("#g-floor").innerHTML = `
      <defs><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1c3f73"/><stop offset="1" stop-color="#0f2547"/></linearGradient></defs>
      <rect x="0" y="${fY}" width="${W}" height="${H - fY}" fill="url(#fl)"/>
      <g stroke="rgba(255,255,255,.55)" stroke-width="2" fill="none">
        <line x1="0" y1="${gB}" x2="${W}" y2="${gB}"/>
        <polyline points="${cx - aw1},${gB} ${cx - aw2},${ay2} ${cx + aw2},${ay2} ${cx + aw1},${gB}"/>
        <path d="M${cx - gW * 0.62} ${gB} Q${cx} ${gB + (H - gB) * 0.36} ${cx + gW * 0.62} ${gB}"/>
      </g>
      <ellipse cx="${bx}" cy="${by + br * 0.9}" rx="${br * 0.9}" ry="${br * 0.3}" fill="rgba(255,255,255,.7)"/>`;
  }

  /* ================= HELPERS VISUALS ================= */
  function setBall(x, y, s, extra = "") {
    ball.style.transform = `translate(${x - L.br}px, ${y - L.br}px) scale(${s}) ${extra}`;
  }
  function resetBall() {
    ball.className = "g-ball"; ball.textContent = ""; ball.style.opacity = 1;
    ballPos = { x: L.bx, y: L.by, s: 1, r: 0 };
    setBall(L.bx, L.by, 1);
  }
  // anima la bola per trams: [{x,y,s,dur,arc,ease}]
  function animBall(segs, token) {
    return new Promise((res) => {
      let i = 0, t0 = performance.now();
      let from = { ...ballPos };
      const ease = { out: (t) => 1 - Math.pow(1 - t, 2), lin: (t) => t, in: (t) => t * t };
      const frame = (now) => {
        if (token !== runId) return res();
        const sg = segs[i];
        const t = Math.min((now - t0) / (sg.dur * 1000), 1), e = (ease[sg.ease || "out"])(t);
        const x = lerp(from.x, sg.x, e), y = lerp(from.y, sg.y, e) - Math.sin(Math.PI * t) * (sg.arc || 0);
        const s = lerp(from.s, sg.s, e);
        ballPos = { x, y, s, r: (ballPos.r || 0) + (sg.spin ?? 14) };
        setBall(x, y, s, `rotate(${ballPos.r}deg)`);
        if (sg.fade) ball.style.opacity = String(1 - e);
        if (t >= 1) {
          from = { x: sg.x, y: sg.y, s: sg.s }; ballPos = { ...ballPos, ...from };
          i++; t0 = now;
          if (i >= segs.length) return res();
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  }
  let ballPos = { x: 0, y: 0, s: 1, r: 0 };

  function moveGK(dx, dy, rot, dur) {
    gkEl.style.transition = `transform ${dur}s cubic-bezier(.2,.8,.3,1)`;
    gkEl.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg)`;
  }
  function act(name, ms = 1400) {
    gkIn.className = `gk-in act-${name}`;
    clearTimeout(act._t);
    act._t = setTimeout(() => (gkIn.className = `gk-in idle-${cfg.idle}`), ms);
  }
  function setProp(emoji, on) {
    const p = gkIn.querySelector(".gk-prop"), t = gkIn.querySelector("#gk-prop");
    if (!p) return;
    if (emoji) t.textContent = emoji;
    p.setAttribute("opacity", on ? "1" : "0");
  }
  function burst(list, x, y, n = 8, spread = 1) {
    for (let i = 0; i < n; i++) {
      const e = document.createElement("span");
      e.className = "g-p"; e.textContent = list[i % list.length];
      const a = rnd(-Math.PI, 0), d = rnd(60, 160) * spread;
      e.style.left = x + "px"; e.style.top = y + "px";
      e.style.setProperty("--dx", Math.cos(a) * d + "px");
      e.style.setProperty("--dy", Math.sin(a) * d + "px");
      e.style.setProperty("--r", rnd(-180, 180) + "deg");
      e.style.animationDelay = rnd(0, 0.15) + "s";
      fx.appendChild(e);
      setTimeout(() => e.remove(), 1600);
    }
  }
  function showLabel(text) {
    label.textContent = text; label.classList.remove("on"); void label.offsetWidth; label.classList.add("on");
  }
  function showBig(text, cls) {
    big.textContent = text; big.className = "g-big " + cls; void big.offsetWidth; big.classList.add("on");
  }
  function say(text) {
    bubble.textContent = text;
    bubble.style.left = L.cx + "px"; bubble.style.top = L.gT - 8 + "px";
    bubble.classList.remove("on"); void bubble.offsetWidth; bubble.classList.add("on");
  }
  function shake() { scene.classList.remove("shake"); void scene.offsetWidth; scene.classList.add("shake"); }
  function renderDots() {
    dots.innerHTML = Array.from({ length: SHOTS }, (_, i) => {
      const r = results[i];
      return `<i class="${r ? r : i === shotN && state !== "end" ? "cur" : ""}"></i>`;
    }).join("");
    $("#g-goals").textContent = goals;
  }

  /* ================= LÒGICA D'UN XUT ================= */
  function decide(shot) {
    // fora o pal
    if (shot.miss) return { result: "miss", ball: "normal" };
    if (shot.post) return { result: "post", ball: "normal" };
    // especials del personatge
    for (const sp of cfg.specials || []) {
      if (sp.cond && !sp.cond(shot)) continue;
      const n = used[sp.id] || 0;
      const chance = sp.cond ? sp.chance : sp.chance * Math.pow(0.45, n);
      if (Math.random() < chance) { used[sp.id] = n + 1; return { ...sp, special: true }; }
    }
    // xut normal: els racons i els xuts forts són més difícils
    const corner = Math.max(Math.abs(shot.hx), shot.hy);
    const p = clamp(cfg.skill * (1.2 - 0.55 * corner - 0.3 * shot.power), 0.04, 0.92);
    return { result: Math.random() < p ? "save" : "goal", ball: "normal" };
  }

  async function shoot(shot) {
    const token = ++runId;
    state = "flying";
    hint.classList.remove("on");
    const d = decide(shot);
    const T = clamp(0.62 - shot.power * 0.26, 0.34, 0.62);
    sfx.shoot(); GV.vibrate(15);

    // ---- porter: com reacciona ----
    const dx = clamp(shot.tx - L.cx, -L.gW * 0.36, L.gW * 0.36);
    const dy = shot.hy > 0.45 ? -(shot.hy - 0.35) * L.gH * 0.55 : 0;
    const rot = clamp(dx / (L.gW / 2), -1, 1) * (Math.abs(shot.hx) > 0.3 ? 58 : 18);
    const reactDelay = (1 - cfg.skill) * 120;

    if (d.special) {
      sfx.special(); showLabel(d.label);
      if (d.prop) setProp(d.prop, true);
      act(d.act, 1800);
      burst(d.burst || ["✨"], L.cx, L.gT + L.gH * 0.4, 7, 0.8);
    }

    if (d.result === "save" && d.act === "teleport") {
      setTimeout(() => moveGK(dx, dy, rot * 0.3, 0.04), T * 1000 * 0.7);
    } else if (d.result === "save" && d.ball === "normal") {
      setTimeout(() => moveGK(dx, dy, rot, T * 0.85), reactDelay);
    } else if (d.result === "goal" && !d.special) {
      // es tira malament: cap a l'altre costat o tard
      if (Math.random() < 0.55) setTimeout(() => moveGK(-dx * 0.8 || rnd(-1, 1) * L.gW * 0.3, 0, -rot * 0.8 || rnd(-40, 40), T * 0.8), reactDelay);
      else setTimeout(() => moveGK(dx * 0.45, dy * 0.3, rot * 0.4, T * 1.1), reactDelay + 120);
    } else if (d.result === "goal" && d.act === "aside") {
      moveGK(-Math.sign(dx || 1) * L.gW * 0.42, 0, 0, 0.45);
    } else if ((d.result === "miss" || d.result === "post") && !d.special) {
      setTimeout(() => moveGK(dx * 0.6, dy * 0.5, rot * 0.5, T), reactDelay);
    }

    // ---- bola ----
    const sEnd = 0.42;
    if (d.ball === "stopDrop") {
      const mx = lerp(L.bx, shot.tx, 0.72), my = lerp(L.by, shot.ty, 0.72);
      await animBall([{ x: mx, y: my, s: lerp(1, sEnd, 0.72), dur: T * 0.7, arc: 16 }], token);
      ball.classList.add("stuck");
      await wait(650);
      ball.classList.remove("stuck");
      await animBall([{ x: mx + rnd(-20, 20), y: L.gB + (L.by - L.gB) * 0.3, s: 0.6, dur: 0.45, ease: "in", spin: 4 }], token);
      await finish(d, shot, token);
    } else if (d.ball === "heartOut") {
      const mx = lerp(L.bx, shot.tx, 0.5), my = lerp(L.by, shot.ty, 0.5);
      await animBall([{ x: mx, y: my, s: 0.7, dur: T * 0.5, arc: 10 }], token);
      ball.classList.add("emoji"); ball.textContent = cfg.idle === "bounce" ? "💗" : "❤️";
      const side = shot.tx < L.cx ? -1 : 1;
      await animBall([{ x: L.cx + side * (L.gW * 0.75), y: L.gT - L.gH * 0.3, s: 0.5, dur: 0.7, arc: 40, spin: 0, fade: true }], token);
      await finish(d, shot, token);
    } else if (d.ball === "falcon") {
      const mx = lerp(L.bx, shot.tx, 0.78), my = lerp(L.by, shot.ty, 0.78);
      await animBall([{ x: mx, y: my, s: lerp(1, sEnd, 0.78), dur: T * 0.75, arc: 16 }], token);
      const f = document.createElement("span"); f.className = "g-falcon"; f.textContent = "🦅";
      f.style.left = L.W + 40 + "px"; f.style.top = my - 30 + "px"; fx.appendChild(f);
      ball.classList.add("stuck");
      requestAnimationFrame(() => { f.style.transform = `translate(${mx - L.W - 40}px, 0)`; });
      await wait(420);
      ball.classList.remove("stuck");
      f.style.transition = "transform .7s ease-in"; f.style.transform = `translate(${-L.W - 120}px, -160px) scaleX(1)`;
      await animBall([{ x: -80, y: my - 160, s: 0.4, dur: 0.7, ease: "in", spin: 2 }], token);
      setTimeout(() => f.remove(), 900);
      await finish(d, shot, token);
    } else if (d.ball === "slice") {
      await animBall([{ x: shot.tx, y: shot.ty, s: sEnd, dur: T, arc: 18 }], token);
      ball.style.opacity = 0;
      for (const side of [-1, 1]) {
        const h = document.createElement("span"); h.className = "g-half " + (side < 0 ? "l" : "r");
        h.style.left = shot.tx - L.br * sEnd + "px"; h.style.top = shot.ty - L.br * sEnd + "px";
        h.style.width = h.style.height = L.br * 2 * sEnd + "px";
        h.style.setProperty("--dx", side * 90 + "px");
        fx.appendChild(h); setTimeout(() => h.remove(), 1200);
      }
      const sl = document.createElement("span"); sl.className = "g-slash";
      sl.style.left = shot.tx + "px"; sl.style.top = shot.ty + "px"; fx.appendChild(sl);
      setTimeout(() => sl.remove(), 600);
      await finish(d, shot, token);
    } else {
      // trajectòria normal
      await animBall([{ x: shot.tx, y: shot.ty, s: sEnd, dur: T, arc: 18 }], token);
      if (d.result === "goal") {
        netEl.classList.remove("hit"); void netEl.offsetWidth; netEl.classList.add("hit");
        sfx.net();
        animBall([{ x: shot.tx + (shot.tx - L.cx) * 0.08, y: shot.ty + 6, s: 0.36, dur: 0.15 },
                  { x: shot.tx + (shot.tx - L.cx) * 0.1, y: L.gB - 6, s: 0.36, dur: 0.35, ease: "in", spin: 3 }], token);
      } else if (d.result === "save") {
        sfx.save();
        animBall([{ x: shot.tx + rnd(-120, 120), y: L.gB + rnd(40, 120), s: 0.65, dur: 0.55, arc: 50, fade: true }], token);
      } else if (d.result === "post") {
        sfx.post();
        const side = shot.tx < L.cx ? -1 : 1;
        animBall([{ x: shot.tx + side * 110, y: shot.ty + 90, s: 0.6, dur: 0.6, arc: 40, fade: true }], token);
      } else {
        animBall([{ x: shot.tx + (shot.tx - L.cx) * 0.3, y: shot.ty - 50, s: 0.3, dur: 0.35, fade: true }], token);
      }
      await finish(d, shot, token);
    }
  }

  async function finish(d, shot, token) {
    if (token !== runId) return;
    const isGoal = d.result === "goal";
    results[shotN] = isGoal ? "goal" : "save";
    if (isGoal) goals++;
    renderDots();

    const fxX = L.cx, fxY = L.gT + L.gH * 0.35;
    if (isGoal) {
      showBig("GOOOL!", "goal"); GV.flash(); shake(); GV.vibrate([40, 40, 80]); sfx.cheer();
      const r = cfg.onGoal; if (r) { if (!d.special || d.act === "aside") act(r.act, 1600); burst(r.burst, fxX, fxY, 9); }
      say(pick(cfg.lines.goal)); GV.playVoice(`${ch.id}_gol`);
    } else {
      const txt = d.result === "post" ? "PAL!" : d.result === "miss" ? "FORA!" : "ATURADA!";
      showBig(txt, d.result === "save" ? "save" : "miss");
      if (d.result === "save") { GV.vibrate(30); shake(); }
      sfx.sad();
      const r = cfg.onSave;
      if (r && d.result === "save") { if (!d.special) act(r.act, 1600); burst(r.burst, fxX, fxY, 9); }
      say(pick(cfg.lines.save)); GV.playVoice(`${ch.id}_parada`);
    }
    setProp(null, false);

    await wait(2200);
    if (token !== runId) return;
    shotN++;
    if (shotN >= SHOTS) return end();
    nextShot();
  }

  function nextShot() {
    state = "ready";
    moveGK(0, 0, 0, 0.5);
    gkIn.className = `gk-in idle-${cfg.idle}`;
    resetBall();
    big.classList.remove("on");
    renderDots();
    if (shotN === 0) hint.classList.add("on");
  }

  async function end() {
    state = "end";
    renderDots();
    const saves = SHOTS - goals;
    const [title, cls] =
      goals >= 4 ? ["HUMILIACIÓ TOTAL 🔥", "win"] :
      goals === 3 ? ["HAS GUANYAT 🏆", "win"] :
      goals === 2 ? ["GUANYA EL PORTER 🧤", "lose"] :
      ["MURALLA ABSOLUTA 🧱", "lose"];
    $("#g-end-face").src = `img/face/${ch.id}.webp`;
    $("#g-end-title").textContent = title;
    $("#g-end-title").className = "g-end-title " + cls;
    $("#g-end-score").innerHTML = `<b>${goals}</b> GOLS · <b>${saves}</b> ATURADES`;
    $("#g-end-quote").textContent = `“${ch.line}”`;
    endEl.classList.add("on");
    if (cls === "win") sfx.cheer(); else sfx.sad();
    await wait(700);
    if (state === "end") GV.playVoice(ch.id);
  }

  /* ================= GESTOS ================= */
  let sw = null;
  scene.addEventListener("pointerdown", (e) => {
    if (state !== "ready") return;
    sw = { x: e.clientX, y: e.clientY, t: performance.now(), pts: [[e.clientX, e.clientY, performance.now()]] };
    try { scene.setPointerCapture(e.pointerId); } catch (err) {}
  });
  scene.addEventListener("pointermove", (e) => {
    if (!sw) return;
    sw.pts.push([e.clientX, e.clientY, performance.now()]);
    if (sw.pts.length > 6) sw.pts.shift();
  });
  scene.addEventListener("pointerup", (e) => {
    if (!sw || state !== "ready") { sw = null; return; }
    const s = sw; sw = null;
    const r = scene.getBoundingClientRect();
    const x0 = s.x - r.left, y0 = s.y - r.top, x1 = e.clientX - r.left, y1 = e.clientY - r.top;
    const dx = x1 - x0, dy = y1 - y0;
    if (dy > -35 || Math.abs(dy) < Math.abs(dx) * 0.35) return; // ha de ser cap amunt
    const first = s.pts[0], dt = Math.max(performance.now() - first[2], 16);
    const speed = Math.hypot(e.clientX - first[0], e.clientY - first[1]) / dt; // px/ms
    const power = clamp((speed - 0.5) / 2.5, 0, 1);

    // on va la bola: si has deixat anar el dit sobre la porteria, allà; si no, allargem la direcció
    let tx, ty;
    if (y1 <= L.gB) { tx = x1; ty = y1; }
    else {
      const hy0 = clamp(0.15 + power * 0.7, 0.1, 0.95);
      ty = L.gB - L.gH * hy0;
      const k = (ty - L.by) / dy;
      tx = L.bx + dx * k;
    }
    const inX = (tx - L.gL) / L.gW, inY = (L.gB - ty) / L.gH; // 0..1 dins porteria
    const postTol = 0.045;
    const shot = {
      tx, ty, power,
      hx: clamp((tx - L.cx) / (L.gW / 2), -1, 1), hy: clamp(inY, 0, 1),
      miss: inX < -postTol || inX > 1 + postTol || inY > 1 + postTol || inY < -0.05,
      post: !(inX < -postTol || inX > 1 + postTol || inY > 1 + postTol) &&
            (Math.abs(inX) < postTol || Math.abs(inX - 1) < postTol || Math.abs(inY - 1) < postTol),
    };
    shoot(shot);
  });

  /* ================= INICI / SORTIDA ================= */
  function start(character) {
    ch = character; cfg = GK[ch.id];
    document.documentElement.style.setProperty("--accent", ch.color);
    $("#g-face").src = `img/face/${ch.id}.webp`;
    $("#g-name").textContent = ch.name;
    gkIn.innerHTML = goalieSVG(cfg, `img/face/${ch.id}.webp`);
    endEl.classList.remove("on");
    shotN = 0; goals = 0; results = []; used = {}; runId++;
    fx.innerHTML = ""; label.classList.remove("on"); bubble.classList.remove("on");
    GV.loadVoice(`${ch.id}_gol`); GV.loadVoice(`${ch.id}_parada`);
    requestAnimationFrame(() => {
      layout();
      gkEl.style.transition = "none"; gkEl.style.transform = "none";
      nextShot();
      say(pick(["Vinga, xuta si tens collons!", "A veure què saps fer...", "Aquí no entra res."]));
    });
  }
  function exit() { state = "off"; runId++; endEl.classList.remove("on"); }

  $("#g-exit").onclick = () => history.back();
  $("#g-back").onclick = () => history.back();
  $("#g-again").onclick = () => { GV.stopVoice(); GV.blip(660); start(ch); };
  window.addEventListener("resize", () => { if (state !== "off") { layout(); if (state === "ready") resetBall(); } });

  window.Game = { start, exit };
})();
