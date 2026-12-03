(() => {
  const G = window.GERYS;
  const N = G.length;
  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;
  const vibrate = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  let idx = 0; // personatge seleccionat (enter): sempre comença pel #01
  let pos = idx;                            // posició contínua del carrusel (float)
  let screen = "intro";

  /* ================= AUDIO ================= */
  // iOS: que soni encara que l'iPhone estigui en mode silenci
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}

  let ctx, master, analyser, current = null;
  const buffers = {};

  function initAudio() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 1;
    analyser = ctx.createAnalyser(); analyser.fftSize = 64;
    master.connect(analyser); analyser.connect(ctx.destination);
    G.forEach((g) => loadVoice(g.id));
    if (!eqOn) { eqOn = true; eqLoop(); }
  }
  let eqOn = false, wasHidden = false;
  // desbloqueja l'àudio (s'ha de cridar dins d'un toc): iOS demana un buffer buit + resume
  function unlock() {
    initAudio();
    const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();
    s.buffer = b; s.connect(ctx.destination); s.start(0);
    if (ctx.state !== "running") ctx.resume();
  }
  // si el mòbil suspèn l'àudio (bloqueig de pantalla, trucada...), el reprenem al següent toc
  // En tornar d'una altra app, l'iPhone pot deixar l'àudio "interromput" i no reprendre'l mai més:
  // en aquest cas el tornem a crear de zero, dins del primer toc (perquè iOS el deixi sonar).
  function rebuildAudio() {
    const old = ctx;
    try { if (current) { current.onended = null; current.stop(); } } catch (e) {}
    current = null; ctx = null;
    Music.reset(); sfxOn.clear();
    for (const k in buffers) delete buffers[k];          // es tornen a descodificar (venen de la memòria cau)
    try { old && old.close(); } catch (e) {}
    unlock();
    ["sfx_coin", "sfx_power", "intro", "sfx_horn", "sfx_crowd"].forEach(loadVoice);
    if (coined) Music.start();
  }
  const resume = () => {
    if (!ctx || ctx.state === "running") { wasHidden = false; return; }
    if (wasHidden || ctx.state === "interrupted") { wasHidden = false; rebuildAudio(); return; }
    ctx.resume();
  };
  // en captura: s'executa abans que el carrusel o els botons intentin fer sonar res
  document.addEventListener("pointerup", resume, { capture: true });
  document.addEventListener("touchend", resume, { passive: true, capture: true });
  document.addEventListener("click", resume, { capture: true });

  // les frases poden portar etiquetes de veu tipus [whispers] (no es mostren)
  // i {text|pronúncia}: a la pantalla surt "text", la veu diu "pronúncia"
  const clean = (t) => String(t).replace(/\[[^\]]*\]\s*/g, "").replace(/\{([^|}]*)\|[^}]*\}/g, "$1").trim();
  function loadVoice(id) {
    if (buffers[id] !== undefined) return buffers[id];
    buffers[id] = fetch(`audio/${id}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((ab) => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)))
      .catch(() => null);
    return buffers[id];
  }

  let voiceToken = 0;
  const speaking = (on, g) => {
    $("#ch-quote").classList.toggle("speaking", !!on && screen === "chosen");
  };
  let currentId = null;
  const isPlaying = (id) => !!current && currentId === id;
  function playVoice(id, vol = 1) {
    if (!ctx) return;
    stopVoice();
    const token = ++voiceToken;
    const g = G.find((x) => x.id === id);
    loadVoice(id).then((buf) => {
      if (!buf || token !== voiceToken) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      if (vol !== 1) { const g = ctx.createGain(); g.gain.value = vol; src.connect(g); g.connect(master); } else src.connect(master);
      src.start();
      current = src; currentId = id; speaking(true, g); Music.duck(true);
      src.onended = () => { if (current === src) { current = null; speaking(false); Music.duck(false); } };
    });
  }
  // efectes gravats (sirena, públic...): sonen per sobre, sense tallar la veu
  const sfxOn = new Set();
  function playSfx(id, vol = 1, delay = 0) {
    if (!ctx) return;
    loadVoice(id).then((buf) => {
      if (!buf) return;
      const src = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = vol; src.buffer = buf; src.connect(g); g.connect(master);
      src.start(ctx.currentTime + delay);
      const it = { src, g }; sfxOn.add(it); src.onended = () => sfxOn.delete(it);
    });
  }
  function fadeSfx(sec = 0.4) {   // apaga suaument els efectes que encara sonen
    if (!ctx) return;
    const t = ctx.currentTime;
    sfxOn.forEach(({ src, g }) => {
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + sec);
      try { src.stop(t + sec + 0.05); } catch (e) {}
    });
    sfxOn.clear();
  }
  function stopVoice() {
    voiceToken++;
    speaking(false);
    if (current) { current.onended = null; try { current.stop(); } catch (e) {} current = null; Music.duck(false); }
  }

  // efectes de so sintetitzats (estil arcade)
  function blip(freq = 660, dur = 0.06, type = "square", vol = 0.07) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function arp(notes, step = 0.07, type = "square", vol = 0.06) {
    notes.forEach((f, i) => setTimeout(() => blip(f, step * 1.4, type, vol), i * step * 1000));
  }
  function whoosh() {
    if (!ctx) return;
    const len = ctx.sampleRate * 0.6, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    f.type = "bandpass"; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(4000, t + 0.5);
    g.gain.value = 0.22; s.buffer = b; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start();
  }

  /* ---------- MÚSICA DE FONS (chiptune original, generada en directe) ---------- */
  const Music = (() => {
    const BPM = 132, S = 60 / BPM / 4;          // durada d'una semicorxera
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    // progressió La m – Fa – Do – Sol (1 compàs cadascun, 16 passos)
    const CH = [
      { root: 45, notes: [57, 60, 64] },
      { root: 41, notes: [53, 57, 60] },
      { root: 48, notes: [55, 60, 64] },
      { root: 43, notes: [55, 59, 62] },
    ];
    // melodia en corxeres (8 per compàs), 0 = silenci; dues variacions
    const MEL = [
      [76, 0, 72, 74, 76, 79, 76, 74,  72, 0, 69, 0, 72, 74, 72, 69,  67, 0, 72, 0, 76, 0, 79, 77,  74, 0, 0, 71, 74, 0, 0, 0],
      [81, 0, 79, 76, 79, 0, 76, 74,  77, 0, 76, 74, 72, 0, 69, 72,  79, 0, 76, 0, 72, 74, 76, 79,  74, 76, 74, 71, 67, 0, 0, 0],
    ];
    let out, noise, timer = null, step = 0, next = 0, on = true, playing = false;

    function setup() {
      if (out) return;
      out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
      const len = ctx.sampleRate * 0.5; noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    function tone(t, midi, dur, type, vol) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = mtof(midi);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
    }
    function kick(t) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.2);
    }
    function hit(t, freq, dur, vol) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; f.type = "highpass"; f.frequency.value = freq;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02);
    }
    function schedule(i, t) {
      const bar = Math.floor(i / 16) % 4, s16 = i % 16, loop = Math.floor(i / 64);
      const ch = CH[bar];
      // baix: corxeres alternant octava
      if (s16 % 2 === 0) tone(t, ch.root + (s16 % 4 === 2 ? 12 : 0), S * 1.8, "triangle", 0.5);
      // arpegi suau
      tone(t, ch.notes[s16 % 3] + 12, S * 0.9, "square", 0.045);
      // melodia (la primera volta només ritme, per entrar de mica en mica)
      if (loop > 0 && s16 % 2 === 0) {
        const m = MEL[loop % 2][bar * 8 + s16 / 2];
        if (m) tone(t, m, S * 1.9, "square", 0.09);
      }
      // bateria
      if (s16 === 0 || s16 === 8 || s16 === 10) kick(t);
      if (s16 === 4 || s16 === 12) hit(t, 1500, 0.14, 0.35);
      if (s16 % 2 === 1) hit(t, 7000, 0.03, 0.12);
    }
    function tick() {
      while (next < ctx.currentTime + 0.12) { schedule(step, next); step++; next += S; }
    }
    function start() {
      if (!ctx || playing || !on) return;
      setup(); playing = true;
      next = ctx.currentTime + 0.08;
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setValueAtTime(0, ctx.currentTime);
      out.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 1.5);
      timer = setInterval(tick, 25); tick();
    }
    function stop() {
      if (!playing) return;
      playing = false; clearInterval(timer);
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    }
    // baixa la música quan parla un personatge
    function duck(down) {
      if (!out || !playing) return;
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setTargetAtTime(down ? 0.035 : 0.16, ctx.currentTime, down ? 0.05 : 0.4);
    }
    function toggle() { on = !on; on ? start() : stop(); return on; }
    function reset() { clearInterval(timer); playing = false; out = null; noise = null; }   // l'àudio s'ha recreat
    return { start, stop, duck, toggle, reset, get on() { return on; } };
  })();

  // equalitzador que es mou amb la veu
  const eqBars = [...document.querySelectorAll("#eq i")];
  const eqEl = $("#eq");
  function eqLoop() {
    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(data);
      let sum = 0;
      if (current || eqEl.classList.contains("on")) {
        eqBars.forEach((b, i) => {
          const v = data[2 + i * 3] / 255; sum += v;
          b.style.height = 3 + v * 15 + "px";
        });
        eqEl.classList.toggle("on", sum > 0.3);
      }
      requestAnimationFrame(tick);
    };
    tick();
  }

  /* ================= BUILD ================= */
  const track = $("#track"), roster = $("#roster"), stage = $("#stage");
  const cards = G.map((g, i) => {
    const c = document.createElement("div");
    c.className = "card"; c.style.setProperty("--c", g.color);
    c.innerHTML = `<img class="gray" src="img/g/${g.id}.webp" alt="" draggable="false"><img class="col" src="img/${g.id}.webp" alt="${g.name}" draggable="false"><span class="num">${String(i + 1).padStart(2, "0")}</span>`;
    track.appendChild(c);
    c._col = c.querySelector(".col");
    return c;
  });
  const thumbs = G.map((g, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", g.name);
    b.style.setProperty("--c", g.color);
    b.innerHTML = `<img src="img/${g.id}.webp" alt="">`;
    b.addEventListener("click", () => { if (!spinning) go(nearest(i)); });
    roster.appendChild(b);
    return b;
  });

  const mod = (n) => ((n % N) + N) % N;
  const wrapF = (d) => { d = mod(d); return d >= N / 2 ? d - N : d; }; // distància circular
  const nearest = (i) => pos + wrapF(i - pos);                      // destí més curt cap a l'índex i

  // mida de la carta segons l'espai que té de veritat (així no tapa mai el títol ni els botons)
  function fitCards() {
    const st = $("#stage"); if (!st) return;
    const w = st.clientWidth, h = st.clientHeight; if (!w || !h) return;
    const cw = Math.max(120, Math.min(w * 0.66, h * 0.92 * 0.75, 420));   // 3:4, amb marge per la perspectiva
    root.style.setProperty("--cardW", Math.round(cw) + "px");
  }
  if (window.ResizeObserver) new ResizeObserver(fitCards).observe($("#stage"));
  window.addEventListener("resize", fitCards);

  function layout() {
    cards.forEach((c, i) => {
      const d = wrapF(i - pos), a = Math.abs(d), s = Math.sign(d), k = Math.min(a, 1);
      const x = s * (a <= 1 ? a * 74 : 74 + (a - 1) * 38);
      c.style.transform =
        `translateX(${x}%) translateZ(${-a * 150}px) rotateY(${-s * k * 34}deg) scale(${1 - k * 0.2})`;
      c.style.zIndex = String(100 - Math.round(a * 10));
      c.style.opacity = a > 3.2 ? 0 : 1;
      c._col.style.opacity = String(1 - Math.min(a * 1.6, 1));
      c.classList.toggle("on", a < 0.5);
    });
  }

  function setIdx(newIdx, light) {
    if (newIdx === idx) return false;
    idx = newIdx;
    if (light) {
      // durant la ruleta només actualitzem el mínim (sense fons, barres ni animacions)
      root.style.setProperty("--accent", G[idx].color);
      $("#counter").textContent = `${String(idx + 1).padStart(2, "0")}/${N}`;
      $("#name").textContent = G[idx].name;
      $("#epithet").textContent = G[idx].title;
    } else paint();
    return true;
  }

  function paint() {
    const g = G[idx];
    root.style.setProperty("--accent", g.color);
    $("#bg-img").style.backgroundImage = `url(img/bg/${g.id}.webp)`;
    $("#counter").textContent = `${String(idx + 1).padStart(2, "0")}/${N}`;
    $("#epithet").textContent = g.title;
    const nm = $("#name");
    nm.textContent = g.name; nm.classList.remove("in"); void nm.offsetWidth; nm.classList.add("in");
    renderStats($("#stats"), g);
    fillProfile(g);
    thumbs.forEach((t, i) => t.classList.toggle("on", i === idx));
    const t = thumbs[idx];
    roster.scrollTo({ left: t.offsetLeft - roster.clientWidth / 2 + t.clientWidth / 2, behavior: "smooth" });
  }

  // perfil de sota (es veu lliscant cap avall a la selecció)
  function fillProfile(g) {
    $("#sp-num").textContent = `#${String(G.indexOf(g) + 1).padStart(2, "0")}`;
    $("#sp-cls").textContent = g.cls;
    $("#sp-name").textContent = g.name;
    $("#sp-epithet").textContent = g.title;
    $("#sp-bio").textContent = g.bio;
    renderStats($("#sp-stats"), g);
    const [mv, ...desc] = g.move.split(" — ");
    $("#sp-move").innerHTML = `${mv}<small>${desc.join(" — ")}</small>`;
    $("#sp-quote").textContent = `“${clean(g.line)}”`;
  }
  function renderStats(el, g) {
    el.innerHTML = g.stats
      .map(([k, v, txt]) => `<span>${k}</span><div class="bar"><i></i></div><b>${txt ?? v}</b>`).join("");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.querySelectorAll(".bar i").forEach((bar, i) => {
        bar.style.width = Math.max(g.stats[i][1] * 10, 2) + "%";
      });
    }));
  }

  function pop() {
    const c = cards[idx]; c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop");
  }

  // anar a una posició (pot ser fora de 0..N-1, el carrusel és infinit)
  function go(target, silent) {
    pos = Math.round(target);
    track.classList.remove("dragging");
    layout();
    const changed = setIdx(mod(pos));
    if (changed && !silent) {
      blip(520 + idx * 25);
      vibrate(12);
      playVoice(G[idx].id);
    }
  }

  /* ================= GESTOS (swipe del carrusel) ================= */
  let drag = null;   // { x0, y0, pos0, lastX, lastT, v, moved, axis }
  const step = () => track.clientWidth * 0.74; // px de dit per passar un personatge

  stage.addEventListener("pointerdown", (e) => {
    if (screen !== "select" || spinning) return;
    drag = { x0: e.clientX, y0: e.clientY, pos0: pos, lastX: e.clientX, lastT: performance.now(), v: 0, moved: false, id: e.pointerId };
  });

  stage.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved) {
      if (Math.abs(dx) < 6) return;
      drag.moved = true;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      track.classList.add("dragging");
      stopVoice();
    }
    const now = performance.now(), dt = Math.max(now - drag.lastT, 1);
    drag.v = 0.8 * ((e.clientX - drag.lastX) / dt) + 0.2 * drag.v; // px/ms suavitzat
    drag.lastX = e.clientX; drag.lastT = now;
    pos = drag.pos0 - dx / step();
    layout();
    // "clic" de pas cada vegada que creuem un personatge
    const near = mod(Math.round(pos));
    if (near !== drag.near) {
      if (drag.near !== undefined) { blip(700 + near * 20, 0.025, "square", 0.04); vibrate(6); }
      drag.near = near;
    }
  });

  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag; drag = null;
    if (!d.moved) return;                       // era un toc, el gestiona el click
    const speed = Math.abs(d.v);                 // px/ms
    const dir = d.v < 0 ? 1 : -1;                // dit cap a l'esquerra = següent
    let target;
    if (speed < 0.35) {
      // lliscament lent: va al més proper (però si s'ha mogut prou, avança un)
      target = Math.round(pos);
      if (target === d.pos0 && Math.abs(pos - d.pos0) > 0.25) target = d.pos0 + Math.sign(pos - d.pos0);
    } else {
      // lliscament ràpid: passa al següent en la direcció del dit, i si és molt ràpid, en salta més
      const extra = Math.min(2, Math.floor((speed - 0.35) / 1.1));
      target = (dir > 0 ? Math.ceil(pos - 0.05) : Math.floor(pos + 0.05)) + dir * extra;
      if (target === d.pos0) target += dir;
    }
    go(target);
    stage.dataset.justDragged = "1";
    setTimeout(() => delete stage.dataset.justDragged, 50);
  }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  // tocar una carta: la del mig torna a dir la frase, les dels costats s'hi va
  track.addEventListener("click", (e) => {
    if (stage.dataset.justDragged || spinning) return;
    const c = e.target.closest(".card"); if (!c) return;
    const i = cards.indexOf(c);
    if (i === idx) { if (!isPlaying(G[idx].id)) playVoice(G[idx].id); pop(); vibrate(10); }
    else go(nearest(i));
  });


  let spinning = false;
  $("#random").onclick = () => {
    if (spinning) return;
    spinning = true; document.body.classList.add("spinning");
    const n = 14 + Math.floor(Math.random() * N);
    let k = 0, delay = 60;
    stopVoice();
    const spin = () => {
      pos += 1; layout(); setIdx(mod(pos), true); blip(400 + k * 20, 0.04);
      k++;
      if (k < n) { delay = Math.min(delay * 1.1, 380); setTimeout(spin, delay); }
      else {
        spinning = false; document.body.classList.remove("spinning");
        paint(); pop(); arp([523, 659, 784]); vibrate([20, 40, 30]); playVoice(G[idx].id);
      }
    };
    spin();
  };

  /* ================= FLOW ================= */
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
    screen = id;
  }
  function flash() { const f = $("#flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }

  // INTRO com una recreativa: la màquina està apagada i només es veu la ranura.
  // 1r toc = moneda (activa el so: el mòbil no deixa sonar res abans d'un toc) -> s'encén la pantalla CRT,
  // surt GERYVERSE i comença la música. 2n toc = PREM START.
  let coined = false, coinAt = Infinity;
  function coinIn() {
    if (coined) return; coined = true;
    const I = $("#intro");
    I.classList.add("drop"); playSfx("sfx_coin", 0.9); vibrate(15);
    setTimeout(() => { I.classList.add("power"); playSfx("sfx_power", 0.55); vibrate([15, 40, 25]); }, 600);
    setTimeout(() => { I.classList.add("on"); Music.start(); coinAt = performance.now(); }, 1150);
    setTimeout(() => { if (screen === "intro") playVoice("intro"); }, 1700);   // el Gerard presenta el joc
  }
  try { initAudio(); ["sfx_coin", "sfx_power", "intro"].forEach(loadVoice); } catch (e) {}   // precàrrega

  // PORTADA: mur de Gerards de fons + 5 personatges en ventall
  (function buildCover() {
    const ids = G.map((g) => g.id);
    document.querySelectorAll(".cw-row").forEach((row, r) => {
      const order = ids.slice(r * 3).concat(ids.slice(0, r * 3));      // cada fila comença per un altre
      row.innerHTML = order.concat(order).map((id) => `<img src="img/g/${id}.webp" alt="" loading="lazy">`).join("");
    });
    const hero = [["anime", -2], ["samurai", -1], ["mariachi", 1], ["boss", 2], ["porter", 0]];   // el del mig, l'últim (a sobre)
    $(".cover-hero").innerHTML = hero.map(([id, k]) => {
      const g = G.find((x) => x.id === id), a = Math.abs(k);
      const st = `--c:${g.color};--x:${k * 50}%;--y:${a * 7 + a * a * 2}%;--r:${k * 9}deg;--s:${a ? 1 - a * 0.1 : 1.12};--z:${10 - a};--d:${0.15 + a * 0.12}s`;
      return `<div class="ch-card" style="${st}"><img src="img/${id}.webp" alt=""><b>${g.name}</b></div>`;
    }).join("");
  })();

  function start() {
    if (screen !== "intro") return;
    unlock();
    if (!coined) { coinIn(); return; }
    if (performance.now() - coinAt < 350) return;   // pantalla encara encenent-se, o doble toc
    stopVoice();   // talla la presentació
    whoosh(); arp([392, 523, 659, 784, 1046], 0.06);
    vibrate(30);
    flash();
    layout(); paint();
    show("select");
    Music.start();
    setTimeout(() => playVoice(G[idx].id), 450);
  }

  const musicBtn = $("#music");
  musicBtn.onclick = (e) => {
    e.stopPropagation();
    musicBtn.classList.toggle("off", !Music.toggle());
  };
  musicBtn.addEventListener("pointerdown", (e) => e.stopPropagation());

  // mòbil bloquejat o canvi d'app: atura la música; en tornar, la reprèn
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) { wasHidden = true; Music.stop(); stopVoice(); }
    else if (coined) {
      // Android/escriptori: normalment es pot reprendre sol; si no, es refà al primer toc
      ctx.resume().then(() => { if (ctx.state === "running") wasHidden = false; }).catch(() => {});
      Music.start();
    }
  });
  $("#intro").addEventListener("click", start);

  // PERFIL: la fitxa del personatge (opcional; des d'aquí també es pot anar a jugar)
  function openProfile() {
    const g = G[idx];
    const keep = isPlaying(g.id);   // si encara parla, que acabi la frase
    if (!keep) stopVoice();
    whoosh(); vibrate(12);
    $("#ch-img").style.backgroundImage = `url(img/${g.id}.webp)`;
    $("#ch-name").textContent = g.name;
    $("#ch-epithet").textContent = g.title;
    $("#ch-num").textContent = `#${String(idx + 1).padStart(2, "0")}`;
    $("#ch-cls").textContent = g.cls;
    $("#ch-bio").textContent = g.bio;
    const [mv, ...desc] = g.move.split(" — ");
    $("#ch-move").innerHTML = `${mv}<small>${desc.join(" — ")}</small>`;
    $("#ch-quote").textContent = `“${clean(g.line)}”`;
    $("#ch-scroll").scrollTop = 0;
    show("chosen");
    renderStats($("#ch-stats"), g);
    history.pushState({ chosen: true }, "");
    if (keep) speaking(true, g);
  }
  function back() {
    if (screen === "game") {           // del joc tornem d'on veníem (selecció o perfil)
      window.Game && window.Game.exit();
      stopVoice(); blip(330, 0.08); flash();
      show(gameFrom);
      return;
    }
    if (screen !== "chosen") return;
    stopVoice(); blip(330, 0.08); flash();
    show("select");
  }
  // JUGA: del carrusel directament als penals
  let gameFrom = "select";
  function play() {
    if (spinning) return;
    // si el joc no s'ha carregat (p.ex. el mòbil tenia fitxers antics guardats), recarreguem
    if (!window.Game || !window.PX || !window.GK) { location.replace(location.pathname + "?r=" + Date.now()); return; }
    gameFrom = screen === "chosen" ? "chosen" : "select";
    stopVoice(); arp([523, 659, 784, 1046, 1318], 0.05, "sawtooth", 0.05); whoosh(); flash(); vibrate([30, 30, 60]);
    history.pushState({ game: true }, "");
    show("game");
    window.Game.start(G[idx]);
  }
  $("#choose").onclick = play;
  $("#replay").onclick = () => { playVoice(G[idx].id); pop(); vibrate(10); };
  // en baixar cap al perfil, les cartes es fan petites (i es tornen a fer grans en pujar)
  (function collapseOnScroll() {
    const sc = $("#sel-scroll"), tr = $("#track"), st = $("#stage"), more = $("#sel-more");
    let raf = 0;
    const apply = () => {
      raf = 0;
      const y = sc.scrollTop, h = st.clientHeight || 1;
      const p = Math.min(Math.max(y / (h * 0.8), 0), 1);
      const e = p * p * (3 - 2 * p);                                   // suavitzat
      const t0 = tr.offsetTop;                                         // on comença la carta dins l'escenari
      const ty = Math.max(0, y - t0 + 6);                              // es queda enganxada a dalt mentre s'encongeix
      tr.style.transform = p ? `translateY(${ty.toFixed(1)}px) scale(${(1 - e * 0.6).toFixed(3)})` : "";
      tr.style.opacity = p ? String(Math.max(0, 1 - e * 1.05)) : "";
      more.style.opacity = p ? String(Math.max(0, 1 - p * 3)) : "";
    };
    sc.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(apply); }, { passive: true });
  })();
  $("#sel-more").onclick = () => { $("#sel-scroll").scrollTo({ top: $(".sel-main").offsetHeight - 4, behavior: "smooth" }); vibrate(8); };
  $("#ch-play").onclick = () => { playVoice(G[idx].id); vibrate(10); };
  $("#ch-back").onclick = () => history.back();
  $("#ch-game").onclick = play;
  // botó/gest "enrere" del mòbil: torna enrere dins la web en lloc de sortir-ne
  window.addEventListener("popstate", back);

  // API per al joc de penals (game.js)
  window.GV = {
    get ctx() { return ctx; }, get screen() { return screen; },
    playVoice, stopVoice, loadVoice, playSfx, fadeSfx, clean, blip, arp, whoosh, vibrate, flash, Music,
  };

  // pre-render inicial (sense so)
  layout(); paint();
  root.style.setProperty("--accent", "#ff3ec9");
})();
