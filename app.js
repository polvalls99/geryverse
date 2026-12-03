(() => {
  const G = window.GERYS;
  const N = G.length;
  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;

  let idx = Math.floor(Math.random() * N);
  let screen = "intro";

  /* ================= AUDIO ================= */
  let ctx, master, analyser, current = null;
  const buffers = {};

  function initAudio() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.9;
    analyser = ctx.createAnalyser(); analyser.fftSize = 64;
    master.connect(analyser); analyser.connect(ctx.destination);
    // carrega totes les veus en segon pla
    G.forEach((g) => loadVoice(g.id));
    eqLoop();
  }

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
    const sub = $("#sub");
    if (on && screen === "select") { sub.textContent = g.line; sub.classList.add("on"); }
    else sub.classList.remove("on");
    $("#ch-quote").classList.toggle("speaking", on && screen === "chosen");
  };
  function playVoice(id) {
    if (!ctx) return;
    stopVoice();
    const token = ++voiceToken;
    const g = G.find((x) => x.id === id);
    loadVoice(id).then((buf) => {
      if (!buf || token !== voiceToken) return;
      const src = ctx.createBufferSource();
      src.buffer = buf; src.connect(master); src.start();
      current = src; speaking(true, g);
      src.onended = () => { if (current === src) { current = null; speaking(false); } };
    });
  }
  function stopVoice() {
    voiceToken++;
    speaking(false);
    if (current) { try { current.stop(); } catch (e) {} current = null; }
  }

  // efectes de so sintetitzats (estil arcade)
  function blip(freq = 660, dur = 0.06, type = "square", vol = 0.08) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function arp(notes, step = 0.07, type = "square", vol = 0.07) {
    notes.forEach((f, i) => setTimeout(() => blip(f, step * 1.4, type, vol), i * step * 1000));
  }
  function whoosh() {
    if (!ctx) return;
    const len = ctx.sampleRate * 0.6, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    f.type = "bandpass"; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(4000, t + 0.5);
    g.gain.value = 0.25; s.buffer = b; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start();
  }

  // equalitzador que es mou amb la veu
  const eqBars = [...document.querySelectorAll("#eq i")];
  const eqEl = $("#eq");
  function eqLoop() {
    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(data);
      let sum = 0;
      eqBars.forEach((b, i) => {
        const v = data[2 + i * 3] / 255; sum += v;
        b.style.height = 3 + v * 15 + "px";
      });
      eqEl.classList.toggle("on", sum > 0.3);
      requestAnimationFrame(tick);
    };
    tick();
  }

  /* ================= BUILD ================= */
  const track = $("#track"), roster = $("#roster");
  const cards = G.map((g, i) => {
    const c = document.createElement("div");
    c.className = "card"; c.style.setProperty("--c", g.color);
    c.innerHTML = `<img src="img/${g.id}.webp" alt="${g.name}" draggable="false"><span class="num">${String(i + 1).padStart(2, "0")}</span>`;
    c.addEventListener("click", () => {
      if (dragMoved) return;
      if (i === idx) { playVoice(G[idx].id); pop(); } else go(i);
    });
    track.appendChild(c);
    return c;
  });
  const thumbs = G.map((g, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", g.name);
    b.innerHTML = `<img src="img/${g.id}.webp" alt="" loading="lazy">`;
    b.addEventListener("click", () => go(i));
    roster.appendChild(b);
    return b;
  });

  function wrap(d) { // distància circular més curta
    d = ((d % N) + N) % N;
    return d > N / 2 ? d - N : d;
  }

  function layout() {
    cards.forEach((c, i) => {
      const d = wrap(i - idx), a = Math.abs(d);
      const x = Math.sign(d) * (a === 0 ? 0 : 72 + (a - 1) * 44);
      c.style.transform = `translateX(${x}%) translateZ(${-a * 160}px) rotateY(${-Math.sign(d) * Math.min(a, 1) * 32}deg) scale(${a ? 0.82 : 1})`;
      c.style.zIndex = 100 - a;
      c.style.opacity = a > 3 ? 0 : 1;
      c.style.pointerEvents = a > 2 ? "none" : "auto";
      c.classList.toggle("on", a === 0);
    });
    thumbs.forEach((t, i) => t.classList.toggle("on", i === idx));
  }

  function paint() {
    const g = G[idx];
    root.style.setProperty("--accent", g.color);
    $("#bg-img").style.backgroundImage = `url(img/${g.id}.webp)`;
    $("#counter").textContent = `${String(idx + 1).padStart(2, "0")}/${N}`;
    $("#epithet").textContent = g.title;
    const nm = $("#name");
    nm.textContent = g.name; nm.classList.remove("in"); void nm.offsetWidth; nm.classList.add("in");
    renderStats($("#stats"), g);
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

  function go(i, silent) {
    const prev = idx;
    idx = ((i % N) + N) % N;
    layout(); paint();
    if (!silent && prev !== idx) {
      blip(520 + idx * 25);
      playVoice(G[idx].id);
    }
    if (navigator.vibrate) navigator.vibrate(8);
  }

  /* ================= INPUT ================= */
  $("#prev").onclick = () => go(idx - 1);
  $("#next").onclick = () => go(idx + 1);
  $("#replay").onclick = () => { playVoice(G[idx].id); pop(); };

  $("#random").onclick = () => {
    let n = 14 + Math.floor(Math.random() * N), k = 0, delay = 45;
    const spin = () => {
      idx = (idx + 1) % N; layout(); paint(); blip(400 + k * 20, 0.04);
      k++;
      if (k < n) { delay *= 1.12; setTimeout(spin, delay); }
      else { pop(); arp([523, 659, 784]); playVoice(G[idx].id); }
    };
    stopVoice(); spin();
  };

  let dragX = null, dragMoved = false;
  const stage = $("#stage");
  stage.addEventListener("pointerdown", (e) => { dragX = e.clientX; dragMoved = false; });
  stage.addEventListener("pointermove", (e) => {
    if (dragX === null) return;
    if (Math.abs(e.clientX - dragX) > 10) dragMoved = true;
  });
  const endDrag = (e) => {
    if (dragX === null) return;
    const dx = e.clientX - dragX; dragX = null;
    if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
    setTimeout(() => (dragMoved = false), 0);
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", () => (dragX = null));

  let wheelLock = 0;
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const now = Date.now(); if (now - wheelLock < 250) return; wheelLock = now;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) > 4) go(idx + (d > 0 ? 1 : -1));
  }, { passive: false });

  document.addEventListener("keydown", (e) => {
    if (screen === "intro" && (e.key === "Enter" || e.key === " ")) return start();
    if (screen === "select") {
      if (e.key === "ArrowRight") go(idx + 1);
      if (e.key === "ArrowLeft") go(idx - 1);
      if (e.key === "Enter" || e.key === " ") choose();
    } else if (screen === "chosen" && (e.key === "Escape" || e.key === "Backspace")) back();
  });

  /* ================= FLOW ================= */
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
    screen = id;
  }
  function flash() { const f = $("#flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }

  function start() {
    if (screen !== "intro") return;
    initAudio();
    if (ctx.state === "suspended") ctx.resume();
    whoosh(); arp([392, 523, 659, 784, 1046], 0.06);
    flash();
    layout(); paint();
    show("select");
    setTimeout(() => playVoice(G[idx].id), 450);
  }
  $("#start").onclick = start;
  $("#intro").addEventListener("click", (e) => { if (e.target.id !== "start") start(); });

  function choose() {
    const g = G[idx];
    stopVoice();
    arp([523, 659, 784, 1046, 1318], 0.05, "sawtooth", 0.05);
    flash();
    document.body.classList.remove("shake"); void document.body.offsetWidth; document.body.classList.add("shake");
    $("#ch-img").style.backgroundImage = `url(img/${g.id}.webp)`;
    $("#ch-name").textContent = g.name;
    $("#ch-epithet").textContent = g.title;
    $("#ch-num").textContent = `#${String(idx + 1).padStart(2, "0")}`;
    $("#ch-cls").textContent = g.cls;
    $("#ch-bio").textContent = g.bio;
    const [mv, ...desc] = g.move.split(" — ");
    $("#ch-move").innerHTML = `${mv}<small>${desc.join(" — ")}</small>`;
    $("#ch-quote").textContent = `“${g.line}”`;
    $("#ch-scroll").scrollTop = 0;
    show("chosen");
    renderStats($("#ch-stats"), g);
    const r = $("#ch-ready"); r.classList.remove("go"); void r.offsetWidth; r.classList.add("go");
    setTimeout(() => playVoice(g.id), 300);
  }
  function back() {
    stopVoice(); blip(330, 0.08); flash();
    show("select");
  }
  $("#choose").onclick = choose;
  $("#ch-play").onclick = () => playVoice(G[idx].id);
  $("#ch-back").onclick = back;

  // pre-render inicial (sense so)
  layout(); paint();
  root.style.setProperty("--accent", "#ff3ec9");
})();
