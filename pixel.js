// ============================================================
//  GERYVERSE · PIXEL ART
//  Sprites de porter (48x64 píxels), escenari, porteria, bola.
//  Tot es dibuixa en baixa resolució i es fa gran amb
//  image-rendering: pixelated.
// ============================================================
window.PX = (() => {
  const SKIN = "#eab48d", SKIN_S = "#c98f6b", HAIR = "#2b1d16", FRAME = "#a9b3bd", DARK = "#1a1012";
  const GOLD = "#f5c542", SILVER = "#d3dae1", WHITE = "#ffffff";

  function mk(w, h) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
    const api = {
      c, x,
      r(px, py, pw, ph, col) { x.fillStyle = col; x.fillRect(px, py, pw, ph); },
      p(px, py, col) { x.fillStyle = col; x.fillRect(px, py, 1, 1); },
      line(x0, y0, x1, y1, col, w = 1) {
        x.fillStyle = col;
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let err = dx + dy;
        for (;;) {
          x.fillRect(x0, y0, w, w);
          if (x0 === x1 && y0 === y1) break;
          const e2 = 2 * err;
          if (e2 >= dy) { err += dy; x0 += sx; }
          if (e2 <= dx) { err += dx; y0 += sy; }
        }
      },
    };
    return api;
  }
  // llavor fixa perquè el soroll (pèl, grada...) sigui sempre igual
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
    return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  };

  /* ---------- emoji convertit a pixel art ---------- */
  const emojiCache = {};
  function emoji(e, n = 16) {
    const k = e + n;
    if (emojiCache[k]) return emojiCache[k];
    const g = mk(n, n);
    g.x.font = `${n - 2}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    g.x.textAlign = "center"; g.x.textBaseline = "middle";
    g.x.fillText(e, n / 2, n / 2 + 1);
    // binaritza l'alfa per evitar vores suaus (look pixel)
    const im = g.x.getImageData(0, 0, n, n), d = im.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
    g.x.putImageData(im, 0, 0);
    return (emojiCache[k] = g.c.toDataURL());
  }

  /* ---------- bola de hoquei (negra) ---------- */
  function ball() {
    const g = mk(8, 8);
    const rows = ["..xxxx..", ".xxxxxx.", "xxxxxxxx", "xxxxxxxx", "xxxxxxxx", "xxxxxxxx", ".xxxxxx.", "..xxxx.."];
    rows.forEach((row, y) => [...row].forEach((ch, x) => ch === "x" && g.p(x, y, "#141414")));
    g.p(2, 1, "#5a5a5a"); g.p(1, 2, "#5a5a5a"); g.p(2, 2, "#9a9a9a");
    g.r(5, 6, 2, 1, "#000"); g.p(6, 5, "#000");
    return g.c.toDataURL();
  }

  /* ================= CAP GENÈRIC DEL GERARD ================= */
  function head(g, o = {}) {
    const sk = o.skin || SKIN, ss = o.skinS || SKIN_S;
    if (o.ears !== false) {
      g.r(16, 10, 1, 4, sk); g.r(31, 10, 1, 4, sk); g.p(16, 11, ss); g.p(31, 11, ss);
      g.p(16, 12, "#000"); g.p(31, 12, "#000");          // dilatacions negres
    }
    g.r(18, 5, 12, 15, sk); g.r(17, 6, 14, 13, sk);    // cara
    g.r(18, 19, 12, 1, ss); g.p(17, 18, ss); g.p(30, 18, ss); g.r(19, 18, 10, 1, shade(sk, 0.96));
    if (o.hair !== false) {                              // cabell rapat
      g.r(18, 4, 12, 2, HAIR); g.r(17, 5, 14, 1, HAIR);
      g.p(17, 6, HAIR); g.p(30, 6, HAIR); g.p(17, 7, HAIR); g.p(30, 7, HAIR);
      g.p(19, 6, HAIR); g.p(22, 6, HAIR); g.p(25, 6, HAIR); g.p(28, 6, HAIR);
      g.p(21, 4, "#4a3a30"); g.p(26, 4, "#4a3a30");
    }
    // celles
    const b = o.brows || "normal";
    if (b === "angry") {
      [[19, 8], [20, 8], [21, 9], [22, 9], [25, 9], [26, 9], [27, 8], [28, 8]].forEach(([x, y]) => g.p(x, y, HAIR));
    } else if (b === "raised") {
      g.r(19, 9, 4, 1, HAIR); g.r(25, 8, 4, 1, HAIR);
    } else if (b !== "none") {
      g.r(19, 9, 4, 1, HAIR); g.r(25, 9, 4, 1, HAIR);
    }
    // ulls
    const e = o.eyes || "open";
    if (e === "lidded") { g.p(21, 11, DARK); g.p(26, 11, DARK); g.r(20, 11, 1, 1, ss); g.r(27, 11, 1, 1, ss); }
    else { g.p(20, 11, WHITE); g.p(21, 11, DARK); g.p(26, 11, DARK); g.p(27, 11, WHITE); }
    if (e === "wink") { g.r(26, 11, 2, 1, HAIR); }
    // ulleres
    const gl = o.glasses || "clear";
    if (gl === "clear") {
      g.r(19, 10, 4, 1, FRAME); g.r(19, 12, 4, 1, FRAME); g.p(19, 11, FRAME); g.p(22, 11, FRAME);
      g.r(25, 10, 4, 1, FRAME); g.r(25, 12, 4, 1, FRAME); g.p(25, 11, FRAME); g.p(28, 11, FRAME);
      g.r(23, 10, 2, 1, FRAME); g.r(17, 10, 2, 1, FRAME); g.r(29, 10, 2, 1, FRAME);
    } else if (gl === "pink") {
      g.r(18, 10, 5, 3, "#ff4fae"); g.r(25, 10, 5, 3, "#ff4fae"); g.r(23, 10, 2, 1, "#d6247f");
      g.r(17, 10, 1, 1, "#d6247f"); g.r(30, 10, 1, 1, "#d6247f");
      g.p(19, 10, "#ffc2e2"); g.p(26, 10, "#ffc2e2");
    }
    // nas
    g.r(23, 13, 2, 1, ss); g.p(23, 14, ss);
    // galtes
    if (o.blush) { g.r(18, 14, 2, 1, "#ff9db5"); g.r(28, 14, 2, 1, "#ff9db5"); }
    // boca
    const m = o.mouth || "neutral", LIP = o.lip || "#9c4f4f";
    if (m === "neutral") { g.r(21, 16, 6, 1, LIP); }
    else if (m === "angry") { g.r(20, 15, 8, 3, "#3b0b0b"); g.r(21, 15, 6, 1, WHITE); g.r(23, 17, 2, 1, "#d43a3a"); }
    else if (m === "smile") { g.p(20, 15, DARK); g.p(27, 15, DARK); g.r(21, 16, 6, 1, WHITE); g.r(22, 17, 4, 1, DARK); }
    else if (m === "pout") { g.r(22, 16, 4, 1, LIP); g.r(23, 17, 2, 1, shade(LIP, 0.8)); }
    else if (m === "smirk") { g.r(22, 16, 5, 1, LIP); g.p(27, 15, LIP); }
    else if (m === "tongue") { g.r(22, 16, 5, 1, DARK); g.p(27, 15, DARK); g.r(24, 17, 2, 1, "#ff6f91"); }
  }

  /* ================= COS DE PORTER ================= */
  function body(g, k, o = {}) {
    const j = k.j, t = k.t, pd = k.p, js = shade(j, 0.75);
    const sk = o.skin || SKIN;
    g.r(21, 20, 6, 2, o.skinS || SKIN_S);                         // coll
    g.r(14, 22, 20, 17, j); g.r(12, 23, 24, 5, j);               // tors + espatlles
    g.r(14, 22, 20, 1, shade(j, 1.15));
    g.r(14, 33, 20, 2, t);                                       // franja
    g.r(9, 24, 4, 10, j); g.r(35, 24, 4, 9, j);                  // braços
    g.r(9, 24, 1, 10, js); g.r(38, 24, 1, 9, js);
    g.r(35, 32, 5, 3, t);                                        // mà del stick
    g.r(15, 39, 18, 5, js);                                      // pantalons
    // espinilleres
    for (const x0 of [14, 25]) {
      g.r(x0, 44, 9, 18, pd); g.r(x0, 44, 9, 1, t); g.r(x0, 44, 1, 18, t); g.r(x0 + 8, 44, 1, 18, t);
      for (const y of [49, 54, 59]) g.r(x0 + 1, y, 7, 1, shade(pd, 0.82));
    }
    // patins de 4 rodes (hoquei patins!)
    g.r(13, 62, 11, 1, "#111"); g.r(24, 62, 11, 1, "#111");
    for (const x of [14, 17, 20, 25, 28, 31]) g.r(x, 63, 2, 1, "#888");
  }

  function stickLayer(k, type) {
    const g = mk(48, 64);
    if (type === "katana") {
      g.line(39, 34, 44, 61, "#e6ebf0"); g.line(40, 34, 45, 61, "#9aa3ad");
      g.r(36, 28, 3, 6, "#1a0a0a"); g.r(35, 33, 6, 1, "#c9a14a");
    } else if (type === "guitar") {
      g.line(38, 30, 40, 46, "#5a3a1a", 2); g.r(37, 28, 3, 3, "#3a2410");
      g.r(36, 46, 10, 14, k.s); g.r(35, 49, 12, 9, k.s); g.r(37, 45, 8, 1, k.s); g.r(37, 60, 8, 1, k.s);
      g.r(39, 51, 3, 3, "#2a1a0a"); g.r(38, 56, 6, 1, "#5a3a1a");
    } else {
      g.line(38, 34, 41, 58, k.s, 2); g.line(41, 58, 40, 61, k.s, 2);
      g.r(33, 61, 8, 2, k.s); g.p(32, 61, k.s);
      g.r(38, 34, 2, 3, "#222");
    }
    return g.c;
  }

  function guardaLayer(e) {
    const g = mk(48, 64);
    g.x.font = `15px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    g.x.textAlign = "center"; g.x.textBaseline = "middle";
    g.x.fillText(e, 9, 35);
    const im = g.x.getImageData(0, 0, 48, 64), d = im.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
    g.x.putImageData(im, 0, 0);
    return g.c;
  }

  /* ================= ELS 12 PERSONATGES ================= */
  // cada funció dibuixa: [darrere] → cos → cap → [davant]
  const DRAW = {
    porter(g, k) { body(g, k); head(g, { brows: "angry", mouth: "angry" });
      g.p(31, 7, "#9fd3ff"); g.p(31, 8, "#9fd3ff"); },                                   // suor

    angel(g, k) {
      const W = [3, 5, 7, 8, 9, 10, 10, 9, 9, 8, 7, 6, 4, 3, 2];
      W.forEach((w, i) => { g.r(12 - w, 20 + i, w, 1, "#fffdf5"); g.r(36, 20 + i, w, 1, "#fffdf5");
        g.p(12 - w, 20 + i, "#e3d3a0"); g.p(35 + w, 20 + i, "#e3d3a0"); });
      body(g, k); head(g, { mouth: "smile" });
      g.r(19, 1, 10, 1, "#ffd166"); g.r(19, 3, 10, 1, "#ffd166"); g.p(18, 2, "#ffd166"); g.p(29, 2, "#ffd166");
      g.r(22, 25, 4, 3, "#d4a537"); g.r(23, 28, 2, 1, "#d4a537");                    // cor/emblema
    },

    samurai(g, k) {
      body(g, k);
      for (let y = 24; y < 38; y += 3) g.r(14, y, 20, 1, k.t);                       // làmines d'armadura
      g.r(8, 23, 6, 6, k.j); g.r(34, 23, 6, 6, k.j); g.r(8, 25, 6, 1, k.t); g.r(34, 25, 6, 1, k.t);
      head(g, { hair: false, mouth: "neutral" });
      const H = "#3a0a0e";                                                             // kabuto
      g.r(17, 2, 14, 4, H); g.r(15, 5, 18, 2, H); g.r(15, 6, 18, 1, "#c9a14a");
      g.r(13, 6, 3, 4, H); g.r(32, 6, 3, 4, H);
      [[17, 0], [18, 1], [19, 2], [30, 0], [29, 1], [28, 2]].forEach(([x, y]) => g.p(x, y, "#e8c15a"));
      g.r(23, 1, 2, 2, "#e8c15a");
    },

    diva(g, k) {
      body(g, k);
      const R = rng(4);
      for (let i = 0; i < 26; i++) g.p(14 + Math.floor(R() * 20), 23 + Math.floor(R() * 16), R() > 0.5 ? "#ffd1f3" : "#ff8fd8");
      // abric de pèl rosa
      for (let x = 9; x < 39; x++) { const h = 3 + Math.floor(R() * 3); g.r(x, 20 + (x % 2), 1, h, x % 3 ? "#ff4fae" : "#ff8fd0"); }
      g.r(8, 24, 5, 11, "#ff4fae"); g.r(35, 24, 5, 10, "#ff4fae");
      head(g, { glasses: "pink", mouth: "pout", lip: "#d6407a", brows: "raised" });
      g.p(16, 13, "#ff4fae"); g.p(16, 14, WHITE); g.p(16, 15, "#ff4fae");            // arracada
    },

    gamer(g, k) {
      body(g, k);
      g.r(15, 20, 18, 3, shade(k.j, 1.3));                                             // caputxa
      [[22, 26], [26, 26], [23, 27], [24, 27], [25, 27], [22, 28], [24, 28], [26, 28]].forEach(([x, y]) => g.p(x, y, "#9b6bff")); // invader
      head(g, { brows: "angry", mouth: "neutral" });
      g.r(17, 2, 14, 2, "#111"); g.p(16, 3, "#111"); g.p(31, 3, "#111"); g.r(15, 4, 2, 5, "#111"); g.r(31, 4, 2, 5, "#111");
      g.r(14, 9, 3, 6, "#111"); g.r(31, 9, 3, 6, "#111");
      g.r(14, 11, 1, 2, "#9b6bff"); g.r(33, 11, 1, 2, "#2ef2ff");
      g.line(16, 14, 20, 17, "#111"); g.p(20, 17, "#555");
    },

    boss(g, k) {
      const sk = "#8d5b3d", ss = "#6c4229";
      body(g, k, { skin: sk, skinS: ss });
      for (let x = 15; x < 34; x += 3) g.r(x, 23, 1, 16, "#2c2c2c");                // ratlla diplomàtica
      const R = rng(9);
      for (let x = 9; x < 39; x++) g.r(x, 20 + (x % 2), 1, 3 + Math.floor(R() * 3), x % 3 ? "#3b2a22" : "#5a4032");
      g.r(8, 24, 5, 11, "#3b2a22"); g.r(35, 24, 5, 10, "#3b2a22");
      [[18, 24], [19, 25], [20, 26], [21, 27], [22, 27], [26, 27], [27, 27], [28, 26], [29, 25], [30, 24]].forEach(([x, y]) => g.p(x, y, GOLD));
      g.r(23, 27, 3, 5, GOLD); g.p(24, 28, "#a07a10"); g.p(24, 30, "#a07a10");        // $
      head(g, { skin: sk, skinS: ss, eyes: "lidded", mouth: "neutral", lip: "#5a3020" });
      g.r(26, 16, 4, 1, "#6b3e1e"); g.p(30, 16, "#ff5a1a"); g.p(31, 14, "#9a9a9a"); g.p(32, 12, "#7a7a7a");
    },

    romantic(g, k) {
      body(g, k);
      for (let y = 22; y < 29; y++) g.r(24 - Math.floor((29 - y) / 2), y, 29 - y, 1, SKIN);       // camisa oberta
      g.r(20, 23, 8, 1, SILVER); g.p(19, 22, SILVER); g.p(28, 22, SILVER);
      g.p(17, 26, "#4a4a4a"); g.p(31, 30, "#4a4a4a"); g.p(16, 31, "#4a4a4a");          // brillantor del setí
      head(g, { eyes: "lidded", mouth: "smirk", brows: "raised" });
      g.p(20, 4, "#5a4a40"); g.p(21, 4, "#5a4a40");
    },

    playboy(g, k) {
      body(g, k);
      g.r(14, 22, 4, 17, "#111"); g.r(30, 22, 4, 17, "#111"); g.r(9, 24, 4, 10, "#111"); g.r(35, 24, 4, 9, "#111");
      for (let y = 22; y < 30; y++) g.r(24 - Math.floor((30 - y) / 2), y, 30 - y, 1, SKIN);
      [[19, 23], [20, 24], [21, 25], [22, 26], [23, 26], [24, 26], [25, 26], [26, 25], [27, 24], [28, 23]].forEach(([x, y]) => g.p(x, y, GOLD));
      g.r(23, 27, 2, 3, WHITE); g.p(22, 27, WHITE); g.p(25, 27, WHITE);                // conill
      head(g, { eyes: "wink", mouth: "tongue" });
    },

    arab(g, k) {
      body(g, k);
      g.r(14, 22, 3, 17, "#3b2a1f"); g.r(31, 22, 3, 17, "#3b2a1f"); g.r(17, 22, 1, 17, "#c9a14a"); g.r(30, 22, 1, 17, "#c9a14a");
      head(g, { hair: false, ears: false, brows: "raised", mouth: "neutral" });
      const Wt = "#f4f4f0", Sh = "#d8d8d0";                                            // ghutra + agal
      g.r(16, 2, 16, 4, Wt); g.r(14, 5, 3, 16, Wt); g.r(31, 5, 3, 16, Wt); g.r(11, 19, 7, 6, Wt); g.r(30, 19, 7, 6, Wt);
      g.r(14, 8, 1, 12, Sh); g.r(33, 8, 1, 12, Sh); g.r(17, 5, 14, 1, Sh);
      g.r(16, 2, 16, 1, "#111"); g.r(16, 4, 16, 1, "#111");
      // falcó a l'espatlla
      g.r(35, 15, 5, 7, "#7a5a3a"); g.r(36, 16, 3, 5, "#d9c29a"); g.p(37, 17, "#7a5a3a"); g.p(36, 19, "#7a5a3a");
      g.r(36, 12, 3, 3, "#5a3a1a"); g.p(39, 13, "#e0b000"); g.p(38, 12, "#c9a14a");
    },

    anime(g, k) {
      const P = "#ff9ccf", Ps = "#e57fb6";
      g.r(14, 4, 20, 27, P); g.r(13, 10, 2, 18, Ps); g.r(33, 10, 2, 18, Ps);          // cabell llarg darrere
      body(g, k);
      g.r(14, 22, 20, 3, "#ff8fc7"); g.r(14, 23, 20, 1, WHITE);                       // coll mariner
      g.r(21, 26, 6, 3, "#ff4fae"); g.r(23, 29, 2, 2, "#ff4fae");                     // llaç
      g.r(13, 39, 22, 5, "#ff6fb5"); for (let x = 15; x < 34; x += 3) g.r(x, 39, 1, 5, "#e0559b"); // faldilla
      head(g, { hair: false, blush: true, mouth: "pout", lip: "#d6407a" });
      g.r(17, 4, 14, 3, P); g.r(16, 5, 2, 14, P); g.r(30, 5, 2, 14, P);
      [[18, 7], [21, 7], [24, 7], [27, 7], [19, 7], [25, 7]].forEach(([x, y]) => g.p(x, y, P));
      g.r(12, 2, 4, 3, "#8e2a6a"); g.r(32, 2, 4, 3, "#8e2a6a"); g.p(14, 3, "#c74a9a"); g.p(33, 3, "#c74a9a");
    },

    italia(g, k) {
      body(g, k);
      g.r(14, 22, 7, 11, "#2a8a3e"); g.r(21, 22, 6, 11, "#f4f4f0"); g.r(27, 22, 7, 11, "#e63946");
      g.r(9, 24, 4, 10, "#2a8a3e"); g.r(35, 24, 4, 9, "#e63946");
      [[20, 22], [21, 23], [22, 24], [23, 24], [24, 24], [25, 24], [26, 23], [27, 22]].forEach(([x, y]) => g.p(x, y, GOLD));
      g.r(23, 25, 2, 5, GOLD); g.r(22, 26, 4, 1, GOLD);                                // creu
      g.r(16, 25, 2, 2, "#c1121f");                                                    // clavell
      head(g, { brows: "raised", mouth: "smirk" });
      g.line(26, 16, 30, 15, "#e8d6a8");                                               // escuradents
    },

    mariachi(g, k) {
      body(g, k);
      g.r(12, 27, 24, 11, k.j);                                                        // panxa
      for (const y of [26, 30, 34]) { g.p(14, y, SILVER); g.p(33, y, SILVER); }
      for (let y = 45; y < 61; y += 3) { g.p(14, y, SILVER); g.p(33, y, SILVER); }
      g.r(19, 21, 10, 3, "#d62828"); g.r(23, 21, 2, 3, "#9a1a1a");                    // corbatí
      head(g, { mouth: "pout" });
      const B = "#141414";
      g.r(18, 0, 12, 6, B); g.r(17, 1, 14, 5, B); g.r(17, 4, 14, 1, SILVER);       // copa del sombrero
      g.r(6, 6, 36, 2, B); g.r(3, 5, 4, 2, B); g.r(41, 5, 4, 2, B);                 // ala ampla i corbada
      g.r(1, 3, 3, 3, B); g.r(44, 3, 3, 3, B); g.r(0, 2, 2, 2, B); g.r(46, 2, 2, 2, B);
      for (let x = 4; x < 44; x += 2) g.p(x, 7, SILVER);
      g.p(1, 3, SILVER); g.p(46, 3, SILVER);
      g.p(20, 2, SILVER); g.p(24, 1, SILVER); g.p(28, 2, SILVER);
    },
  };

  const spriteCache = {};
  function goalie(id, cfg) {
    if (spriteCache[id]) return spriteCache[id];
    const g = mk(48, 64);
    (DRAW[id] || DRAW.porter)(g, cfg.kit);
    const stick = stickLayer(cfg.kit, cfg.stick);
    const guarda = guardaLayer(cfg.guarda);
    // retrat (cap) per al marcador i el final
    const h = mk(32, 26);
    h.x.drawImage(g.c, 8, 0, 32, 26, 0, 0, 32, 26);
    return (spriteCache[id] = { body: g.c, stick, guarda, head: h.c.toDataURL() });
  }

  /* ================= ESCENARI ================= */
  function scene(cv, A) {
    // A: mides en píxels d'art: AW, AH, gL, gT, gW, gH, gB, cx, bx, by
    cv.width = A.AW; cv.height = A.AH;
    const x = cv.getContext("2d"); x.imageSmoothingEnabled = false;
    const g = { x, r: (a, b, c, d, col) => { x.fillStyle = col; x.fillRect(a, b, c, d); }, p: (a, b, col) => { x.fillStyle = col; x.fillRect(a, b, 1, 1); } };
    const R = rng(7);
    // fons del pavelló amb bandes (dithering)
    const bands = ["#140f22", "#18122a", "#1d1633", "#211a3a"];
    const wallTop = A.gT + Math.round(A.gH * 0.45);
    for (let y = 0; y < wallTop; y++) g.r(0, y, A.AW, 1, bands[Math.min(3, Math.floor((y / wallTop) * 4))]);
    // focus
    for (const fx of [Math.round(A.AW * 0.2), Math.round(A.AW * 0.8)]) {
      g.r(fx - 3, 2, 6, 2, "#fff7c2"); g.r(fx - 4, 4, 8, 1, "#8a8360");
    }
    // grada: caps de colors
    const crowdTop = 8, crowdBot = A.gT - 14;
    const heads = ["#b8876a", "#9a6c52", "#6c4a36", "#2b1d16"];
    const shirts = ["#5a2a4a", "#2a4a6a", "#6a5a2a", "#3a5a3a", "#5a2a2a", "#4a3a6a", "#7a2a5a"];
    for (let y = crowdTop; y < crowdBot - 2; y += 4) {
      const dim = 0.55 + 0.45 * ((y - crowdTop) / (crowdBot - crowdTop));
      for (let xx = (y / 4) % 2 ? 1 : 3; xx < A.AW - 2; xx += 4) {
        if (R() < 0.7) {
          g.r(xx, y, 2, 2, shade(heads[Math.floor(R() * 4)], dim));
          g.r(xx - 1, y + 2, 4, 2, shade(shirts[Math.floor(R() * shirts.length)], dim));
          if (R() < 0.08) g.r(xx + (R() < 0.5 ? -1 : 2), y - 2, 1, 2, shade(heads[0], dim));   // braç aixecat
        }
      }
    }
    // tanca de la pista amb publicitat
    g.r(0, wallTop - 6, A.AW, 6, "#0d2a52"); g.r(0, wallTop - 6, A.AW, 1, "#ffffff");
    const ads = ["#ff3ec9", "#ffd166", "#3fb950", "#4aa3ff", "#ff6a1a"];
    for (let xx = 2, i = 0; xx < A.AW - 10; xx += 22, i++) g.r(xx, wallTop - 4, 16, 2, ads[i % ads.length]);
    // terra (blau de pista d'hoquei patins) amb dithering
    for (let y = wallTop; y < A.AH; y++) {
      const t = (y - wallTop) / (A.AH - wallTop);
      g.r(0, y, A.AW, 1, t < 0.33 ? "#1c3f73" : t < 0.66 ? "#19396a" : "#163461");
      if (y % 2 === 0) for (let xx = (y / 2) % 4; xx < A.AW; xx += 4) g.p(xx, y, t < 0.5 ? "#21477f" : "#1a3b6d");
    }
    // línies
    const L = (x0, y0, x1, y1) => {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      for (;;) { g.p(x0, y0, "#dbe6f5"); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
    };
    L(0, A.gB, A.AW, A.gB);
    const a1 = A.gW * 0.95, a2 = A.gW * 1.6, ay = A.gB + (A.AH - A.gB) * 0.6;
    L(A.cx - a1, A.gB, A.cx - a2, ay); L(A.cx + a1, A.gB, A.cx + a2, ay); L(A.cx - a2, ay, A.cx + a2, ay);
    // semicercle de l'àrea petita
    let prev = null;
    for (let i = 0; i <= 40; i++) {
      const an = Math.PI * (i / 40), px = A.cx + Math.cos(an) * A.gW * 0.6, py = A.gB + Math.sin(an) * (A.AH - A.gB) * 0.3;
      if (prev) L(prev[0], prev[1], px, py); prev = [px, py];
    }
    // punt de penal
    g.r(A.bx - 3, A.by + 4, 6, 1, "#dbe6f5"); g.r(A.bx - 2, A.by + 3, 4, 1, "#dbe6f5"); g.r(A.bx - 2, A.by + 5, 4, 1, "#dbe6f5");
  }

  function goal(cv, A) {
    const w = A.gW + 4, h = A.gH + 2;
    cv.width = w; cv.height = h;
    const x = cv.getContext("2d"); x.imageSmoothingEnabled = false;
    const r = (a, b, c, d, col) => { x.fillStyle = col; x.fillRect(a, b, c, d); };
    r(2, 2, A.gW, A.gH, "rgba(5,8,20,.55)");
    // xarxa
    for (let yy = 4; yy < h; yy += 3) for (let xx = 3 + (yy % 2); xx < w - 2; xx += 3) r(xx, yy, 1, 1, "rgba(220,230,245,.55)");
    // marc del fons (profunditat)
    const ix = Math.round(A.gW * 0.09), iy = Math.round(A.gH * 0.1);
    r(2 + ix, 2 + iy, A.gW - 2 * ix, 1, "#9c2a1c"); r(2 + ix, 2 + iy, 1, A.gH - iy, "#9c2a1c"); r(2 + A.gW - ix, 2 + iy, 1, A.gH - iy, "#9c2a1c");
    // pals
    r(0, 0, w, 3, "#e8402a"); r(0, 0, 3, h, "#e8402a"); r(w - 3, 0, 3, h, "#e8402a");
    r(0, 0, w, 1, "#ff8a6a"); r(0, 0, 1, h, "#ff8a6a");
  }

  return { goalie, emoji, ball: ball(), scene, goal };
})();
