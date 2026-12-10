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

  /* ================= PORTER (pixel art) ================= */
  let sprite = null;
  function buildGoalie() {
    sprite = PX.goalie(ch.id, cfg);
    gkIn.innerHTML = "";
    for (const [cv, cls] of [[sprite.body, "gk-body"], [sprite.stick, "gk-stick"], [sprite.guarda, "gk-guarda"]]) {
      const c = document.createElement("canvas"); c.width = 48; c.height = 64; c.className = "px " + cls;
      c.getContext("2d").drawImage(cv, 0, 0); gkIn.appendChild(c);
    }
    const prop = document.createElement("img"); prop.className = "px gk-prop"; prop.alt = ""; gkIn.appendChild(prop);
  }

  /* ================= LAYOUT ================= */
  function layout() {
    const W = scene.clientWidth, H = scene.clientHeight;
    const P = Math.min(W / 128, H / 250);             // mida d'un píxel d'art en px de pantalla
    const AW = Math.ceil(W / P), AH = Math.ceil(H / P);
    const gW = 110, gH = 66, cx = Math.round(AW / 2);
    const gT = Math.round(AH * 0.28), gB = gT + gH, gL = cx - gW / 2;
    const bx = cx, by = Math.round(AH * 0.8);
    const A = { AW, AH, gW, gH, cx, gT, gB, gL, bx, by };
    L = { P, W, H, gW: gW * P, gH: gH * P, cx: cx * P, gT: gT * P, gB: gB * P, gL: gL * P, bx: bx * P, by: by * P, br: 5 * P };

    const bg = $("#g-bg"); PX.scene(bg, A);
    Object.assign(bg.style, { width: AW * P + "px", height: AH * P + "px" });
    PX.goal(netEl, A);
    Object.assign(goalEl.style, { left: (gL - 2) * P + "px", top: gT * P + "px", width: (gW + 4) * P + "px", height: (gH + 2) * P + "px" });
    Object.assign(gkEl.style, { width: 48 * P + "px", height: 64 * P + "px", left: (cx - 24) * P + "px", top: (gB - 62) * P + "px" });
    Object.assign(ball.style, { width: L.br * 2 + "px", height: L.br * 2 + "px" });
    const bn = $("#g-banner"); bn.style.top = (gT - 13) * P + "px";
  }

  /* ================= HELPERS VISUALS ================= */
  function setBall(x, y, s, extra = "") {
    ball.style.transform = `translate(${x - L.br}px, ${y - L.br}px) scale(${s}) ${extra}`;
  }
  function resetBall() {
    ball.className = "g-ball px"; ball.style.backgroundImage = `url(${PX.ball})`; ball.style.opacity = 1;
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

  function act(name, ms = 1400) {
    gkIn.className = `gk-in act-${name}`;
    clearTimeout(act._t);
    act._t = setTimeout(() => (gkIn.className = `gk-in idle-${cfg.idle}`), ms);
  }
  function setProp(emoji, on) {
    const p = gkIn.querySelector(".gk-prop");
    if (!p) return;
    if (emoji) p.src = PX.emoji(emoji, 16);
    p.classList.toggle("on", !!on);
  }
  function burst(list, x, y, n = 8, spread = 1) {
    for (let i = 0; i < n; i++) {
      const e = document.createElement("img");
      e.className = "g-p px"; e.src = PX.emoji(list[i % list.length], 14); e.alt = "";
      e.style.width = e.style.height = 14 * L.P + "px";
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
  // frase + el seu àudio (audio/<id>_gol1.mp3, _gol2..., _parada1...), sense repetir la mateixa seguida
  const lastLine = {};
  function sayLine(kind, file) {
    const arr = cfg.lines[kind]; let i = Math.floor(Math.random() * arr.length);
    if (arr.length > 1 && i === lastLine[kind]) i = (i + 1) % arr.length;
    lastLine[kind] = i;
    say(GV.clean(arr[i])); GV.playVoice(`${ch.id}_${file}${i + 1}`);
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

  /* ================= PORTER: POSICIÓ I COS ================= */
  // pose = { x: desplaçament lateral (px), y: salt (px, negatiu = amunt), rot: graus }
  let pose = { x: 0, y: 0, rot: 0 };
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  function moveGK(x, y, rot, dur, ease = "cubic-bezier(.25,.8,.35,1)") {
    pose = { x, y, rot };
    gkEl.style.transition = `transform ${dur}s ${ease}`;
    gkEl.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
  }

  // Zones del cos del sprite (en píxels d'art, origen als patins, al mig). Són les parts que poden tocar la bola.
  const HIT = [
    [-11, -62, 11, 0],   // cap, cos i espinilleres
    [-24, -40, 17, -22], // braços + guarda
    [-12, -8, 22, 0],    // patins + pala del stick
  ];
  // la bola (punt Q en px de pantalla) toca el porter amb aquesta pose?
  function touches(p, qx, qy) {
    const P = L.P, px0 = L.cx + p.x, py0 = L.gB + 2 * P + p.y;   // punt de gir: patins
    const vx = qx - px0, vy = qy - py0, t = (p.rot * Math.PI) / 180;
    const lx = (vx * Math.cos(t) + vy * Math.sin(t)) / P, ly = (-vx * Math.sin(t) + vy * Math.cos(t)) / P;
    const m = 2.5; // radi de la bola
    return HIT.some(([x0, y0, x1, y1]) => lx >= x0 - m && lx <= x1 + m && ly >= y0 - m && ly <= y1 + m);
  }

  // pose necessària perquè el cos del porter passi pel punt A
  function poseFor(ax, ay) {
    const P = L.P, dx = ax - L.cx, h = L.gB + 2 * P - ay;
    const maxSlide = L.gW * 0.2, body = 52 * P, maxJump = L.gH * 0.3;
    let x, rot = 0, y = 0;
    if (Math.abs(dx - pose.x) < L.gW * 0.09) x = dx;                       // a prop: només llisca
    else {
      x = pose.x + clamp((dx - pose.x) * 0.5, -maxSlide, maxSlide);         // llisca una mica...
      rot = clamp((Math.atan2(dx - x, Math.max(h, 4 * P)) * 180) / Math.PI, -82, 82); // ...i s'estira
    }
    const reach = Math.hypot(dx - x, h);
    if (reach > body) y = -Math.min(reach - body * 0.92, maxJump);           // salta per als xuts alts
    return { x, y, rot };
  }

  /* ================= LÒGICA D'UN XUT ================= */
  function pickSpecial(shot, natural) {
    for (const sp of cfg.specials || []) {
      if (sp.cond && !sp.cond(shot)) continue;
      // per defecte: les especials que salven només surten si anava a ser gol, i al revés
      const when = sp.when || (sp.result === "goal" ? "save" : "goal");
      if (when !== "any" && when !== natural) continue;
      const n = used[sp.id] || 0;
      const chance = sp.cond ? sp.chance : sp.chance * Math.pow(0.5, n);
      if (Math.random() < chance) { used[sp.id] = n + 1; return { ...sp, special: true }; }
    }
    return null;
  }

  async function shoot(shot) {
    const token = ++runId;
    state = "flying";
    clearTimeout(shuffleT);
    hint.classList.remove("on");
    const T = clamp(0.66 - shot.power * 0.3, 0.34, 0.66);           // temps de vol de la bola
    sfx.shoot(); GV.vibrate(15);

    // ---- el porter llegeix el xut (o no) i decideix on es tira ----
    const sk = cfg.skill;
    const reads = Math.random() < clamp(sk * 1.15 + 0.1 - shot.power * 0.35, 0.05, 0.95);
    let ax, ay;
    if (reads) {
      ax = shot.tx + gauss() * ((1 - sk) * 0.2 * L.gW + 4);
      ay = shot.ty + gauss() * ((1 - sk) * 0.18 * L.gH + 4);
    } else if (Math.random() < 0.3) {
      ax = L.cx + pose.x; ay = L.gB - L.gH * 0.4;                    // es queda quiet
    } else {
      ax = L.cx + rnd(-0.45, 0.45) * L.gW; ay = L.gB - rnd(0.1, 0.85) * L.gH; // s'arrisca a un costat
    }
    const want = poseFor(ax, ay);
    // temps de reacció i agilitat: si no hi arriba, es queda a mig camí
    const react = 0.05 + (1 - sk) * 0.14;
    const agility = 0.7 + sk * 0.7;
    const need = (0.1 + (Math.abs(want.x - pose.x) / L.gW) * 0.55 + (Math.abs(want.rot) / 90) * 0.24 + (Math.abs(want.y) / L.gH) * 0.35) / agility;
    const avail = Math.max(T - react, 0.05);
    const f = Math.min(1, avail / need);
    const fin = { x: lerp(pose.x, want.x, f), y: want.y * f, rot: want.rot * f };

    // ---- resultat natural: la bola toca el porter on és de veritat? ----
    let natural = shot.miss ? "miss" : shot.post ? "post" : touches(fin, shot.tx, shot.ty) ? "save" : "goal";
    let d = { result: natural, ball: "normal" };
    if (natural === "goal" || natural === "save") {
      const sp = pickSpecial(shot, natural);
      if (sp) d = sp;
    }

    // ---- moviment del porter ----
    const startMove = (p, dur) => setTimeout(() => { if (token === runId) moveGK(p.x, p.y, p.rot, dur); }, react * 1000);
    if (d.special) {
      sfx.special(); showLabel(d.label);
      if (d.prop) setProp(d.prop, true);
      act(d.act, 1800);
      burst(d.burst || ["✨"], L.cx, L.gT + L.gH * 0.4, 7, 0.8);
      if (d.result === "goal") {
        // distret: s'aparta de la trajectòria de la bola
        const away = -Math.sign(shot.tx - L.cx - pose.x || 1) * L.gW * (d.act === "aside" ? 0.42 : 0.28);
        moveGK(away, 0, 0, d.act === "aside" ? 0.45 : 0.3);
      } else if (d.ball === "normal") {
        // aimbot / sombrero: arriba exactament on va la bola
        const exact = poseFor(shot.tx, shot.ty);
        if (d.act === "teleport") setTimeout(() => token === runId && moveGK(exact.x, exact.y, exact.rot, 0.04), T * 700);
        else startMove(exact, avail);
      }
    } else {
      startMove(fin, avail);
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
      ball.style.backgroundImage = `url(${PX.emoji(cfg.idle === "bounce" ? "💗" : "❤️", 12)})`;
      const side = shot.tx < L.cx ? -1 : 1;
      await animBall([{ x: L.cx + side * (L.gW * 0.75), y: L.gT - L.gH * 0.3, s: 0.5, dur: 0.7, arc: 40, spin: 0, fade: true }], token);
      await finish(d, shot, token);
    } else if (d.ball === "falcon") {
      const mx = lerp(L.bx, shot.tx, 0.78), my = lerp(L.by, shot.ty, 0.78);
      await animBall([{ x: mx, y: my, s: lerp(1, sEnd, 0.78), dur: T * 0.75, arc: 16 }], token);
      const f = document.createElement("img"); f.className = "g-falcon px"; f.src = PX.emoji("🦅", 16); f.alt = "";
      f.style.width = f.style.height = 16 * L.P + "px";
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
        const h = document.createElement("span"); h.className = "g-half px " + (side < 0 ? "l" : "r");
        h.style.backgroundImage = `url(${PX.ball})`;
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
      showBig("GOOOL!", "goal"); GV.flash(); shake(); GV.vibrate([40, 40, 80]);
      GV.playSfx("sfx_horn", 0.14); GV.playSfx("sfx_crowd", 0.45);
      const r = cfg.onGoal; if (r) { if (!d.special || d.act === "aside") act(r.act, 1600); burst(r.burst, fxX, fxY, 9); }
      sayLine("goal", "gol");
    } else {
      const txt = d.result === "post" ? "PAL!" : d.result === "miss" ? "FORA!" : "ATURADA!";
      showBig(txt, d.result === "save" ? "save" : "miss");
      if (d.result === "save") { GV.vibrate(30); shake(); }
      sfx.sad();
      const r = cfg.onSave;
      if (r && d.result === "save") { if (!d.special) act(r.act, 1600); burst(r.burst, fxX, fxY, 9); }
      sayLine("save", "parada");
    }
    setProp(null, false);

    await wait(2200);
    if (token !== runId) return;
    shotN++;
    if (shotN >= SHOTS) return end();
    nextShot();
  }

  // mentre espera el xut, el porter es mou d'un costat a l'altre (busca el forat!)
  let shuffleT = null;
  function shuffle() {
    if (state !== "ready") return;
    const amp = cfg.idle === "drunk" ? 0.2 : cfg.idle === "dance" ? 0.16 : 0.12;
    moveGK(rnd(-amp, amp) * L.gW, 0, 0, rnd(0.25, 0.45), "ease-in-out");
    shuffleT = setTimeout(shuffle, rnd(650, 1500));
  }

  function nextShot() {
    state = "ready";
    moveGK(0, 0, 0, 0.5);
    clearTimeout(shuffleT); shuffleT = setTimeout(shuffle, 900);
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
    const [title, cls, tier] =
      goals >= 4 ? ["HUMILIACIÓ TOTAL 🔥", "win", "humil"] :
      goals === 3 ? ["HAS GUANYAT 🏆", "win", "win"] :
      goals === 2 ? ["GUANYA EL PORTER 🧤", "lose", "lose"] :
      ["MURALLA ABSOLUTA 🧱", "lose", "wall"];
    $("#g-end-face").src = sprite.head;
    $("#g-end-title").textContent = title;
    $("#g-end-title").className = "g-end-title " + cls;
    $("#g-end-score").innerHTML = `<b>${goals}</b> GOLS · <b>${saves}</b> ATURADES`;
    endEl.classList.add("on");
    GV.fadeSfx(0.5);   // que la botzina de l'últim gol no tapi la frase final
    if (cls === "win") { GV.arp([523, 659, 784, 1046, 1318], 0.07, "square", 0.06); GV.playSfx("sfx_crowd", 0.25); } else sfx.sad();
    await wait(700);
    if (state === "end") GV.playVoice(`${ch.id}_final_${tier}`, 1.2);   // frase curta segons el resultat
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
    $("#g-name").textContent = ch.name;
    buildGoalie();
    $("#g-face").src = sprite.head;
    endEl.classList.remove("on");
    shotN = 0; goals = 0; results = []; used = {}; runId++;
    fx.innerHTML = ""; label.classList.remove("on"); bubble.classList.remove("on");
    cfg.lines.goal.forEach((_, i) => GV.loadVoice(`${ch.id}_gol${i + 1}`)); cfg.lines.save.forEach((_, i) => GV.loadVoice(`${ch.id}_parada${i + 1}`));
    ["sfx_horn", "sfx_crowd", ...Object.keys(cfg.lines.final || {}).map((t) => `${ch.id}_final_${t}`)].forEach(GV.loadVoice);
    requestAnimationFrame(() => {
      layout();
      gkEl.style.transition = "none"; gkEl.style.transform = "none"; pose = { x: 0, y: 0, rot: 0 };
      nextShot();
      say(pick(["Vinga, xuta si tens collons!", "A veure què saps fer...", "Aquí no entra res."]));
    });
  }
  function exit() { state = "off"; runId++; clearTimeout(shuffleT); endEl.classList.remove("on"); }

  $("#g-exit").onclick = () => history.back();
  $("#g-back").onclick = () => history.back();
  $("#g-again").onclick = () => { GV.stopVoice(); GV.blip(660); start(ch); };
  window.addEventListener("resize", () => { if (state !== "off") { layout(); if (state === "ready") resetBall(); } });

  window.Game = { start, exit, _t: { touches: (p, x, y) => touches(p, x, y), poseFor: (x, y) => poseFor(x, y), L: () => L } };
})();
