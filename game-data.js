// ============================================================
//  GERYVERSE · TANDA DE PENALS — configuració de cada porter
//
//  skill:   0-1, com de bo és: com sovint llegeix el xut, com de precís
//           es tira i com de ràpid reacciona. El resultat depèn de si el
//           seu cos/guarda/stick toca la bola de veritat.
//  kit:     j = samarreta, t = detalls, p = espinilleres, s = stick
//  guarda:  emoji que porta a la mà (la "guarda" del porter)
//  idle:    animació mentre espera el xut
//  specials: coses úniques que poden passar en un xut
//      chance  probabilitat (es redueix cada cop que surt)
//      result  'save' | 'goal' | 'miss'
//      ball    'normal' | 'stopDrop' | 'heartOut' | 'falcon' | 'slice'
//      act     animació del porter
//      cond    (opcional) només si es compleix, p.ex. xuts alts
//      when    'goal' = només si anava a ser gol (rescat), 'save' = només si
//              l'anava a parar (errada), 'any' = sempre. Per defecte: les que
//              salven fan de rescat i les que regalen gol fan d'errada.
//  onGoal / onSave: reacció quan li fas gol / quan l'atura
//  lines:   frases (text) — si existeix audio/<id>_gol.mp3 o
//           audio/<id>_parada.mp3 també sona l'àudio
// ============================================================
window.GK = {
  porter: {
    skill: 0.72, num: "NPC", idle: "angry",
    kit: { j: "#161616", t: "#ff6a1a", p: "#262626", s: "#c8c8c8" }, guarda: "🧤",
    specials: [
      { id: "crit", chance: 0.18, result: "save", ball: "stopDrop", act: "scream",
        label: "📢 CRIT SÒNIC: «CALVOOO!»", burst: ["💢", "🔊", "💢"] },
    ],
    onGoal: { act: "throwstick", burst: ["💢", "🤬", "💢"] },
    onSave: { act: "flex", burst: ["💪", "🔥"] },
    lines: {
      save: ["[shouting] Aquesta és casa meva, {calvo|calvu}!", "Per això soc el millor, NPC!", "[laughs] Ni amb dos intents, tio!"],
      goal: ["[shouting] {CALVOOO|CALVUUU}! On és la defensa?!", "[frustrated] Però què fas, tio?! NPC!", "[angry] La culpa és vostra, eh!"],
    },
  },

  angel: {
    skill: 0.12, num: "♥", idle: "float", halo: true, wings: true,
    kit: { j: "#f4efe4", t: "#d4a537", p: "#ffffff", s: "#d4a537" }, guarda: "☁️",
    specials: [
      { id: "aside", chance: 0.4, when: "any", result: "goal", ball: "normal", act: "aside",
        label: "😇 ES DEIXA MARCAR", burst: ["✨", "😇"] },
    ],
    onGoal: { act: "applaud", burst: ["👏", "👏", "✨"] },
    onSave: { act: "sorry", burst: ["😳", "🙏"] },
    lines: {
      save: ["[apologetic] Ai, perdona! No volia parar-la!", "[nervous] Uf, ha sigut sense voler! La següent entra, segur!"],
      goal: ["[excited] Molt bé! Quin golàs, campió!", "[warmly] Així m'agrada! Ets un crack!", "[laughs] Ai, mira... com que soc bona persona..."],
    },
  },

  samurai: {
    skill: 0.62, num: "侍", idle: "calm", stick: "katana",
    kit: { j: "#5a1016", t: "#c9a14a", p: "#2b0a0d", s: "#d9dde3" }, guarda: "🍣",
    specials: [
      { id: "slice", chance: 0.3, result: "save", ball: "slice", act: "slash",
        label: "⚔️ TALL DEL MONT FUJI", burst: ["🌸", "🌸", "🌸", "🌸"] },
    ],
    onGoal: { act: "kneel", burst: ["🍂"] },
    onSave: { act: "bow", burst: ["🌸", "🌸"] },
    lines: {
      save: ["[calm] El meu honor està intacte.", "[calm] Mamotta. Protegit.", "[calm] La porteria no caurà mai."],
      goal: ["[sighs] Deshonor...", "[sad] El meu mestre estaria decebut.", "[calm] Meditaré sobre aquest gol."],
    },
  },

  diva: {
    skill: 0.42, num: "💅", idle: "pose",
    kit: { j: "#ff3ec9", t: "#ffd1f3", p: "#ff8fd8", s: "#ff9ee6" }, guarda: "👜",
    specials: [
      { id: "selfie", chance: 0.25, result: "goal", ball: "normal", act: "selfie", prop: "📱",
        label: "📸 S'ESTAVA FENT UN SELFIE", burst: ["📸", "✨"] },
    ],
    onGoal: { act: "offended", burst: ["😤", "💔"] },
    onSave: { act: "hairflip", burst: ["✨", "💖", "✨", "💎", "✨"] },
    lines: {
      save: ["[sarcastic] Ni un cabell fora de lloc, amor.", "[confident] Slay, cuca. Slay.", "[sarcastic] Això és talent, cuca."],
      goal: ["[shouting] Perdona?! M'has despentinat!", "[sarcastic] Aquesta bola no estava a l'altura.", "[angry] Ni t'atreveixis a celebrar-ho."],
    },
  },

  gamer: {
    skill: 0.5, num: "300ms", idle: "twitch",
    kit: { j: "#1b1030", t: "#9b6bff", p: "#2a1d4a", s: "#9b6bff" }, guarda: "🎮",
    specials: [
      { id: "lag", chance: 0.28, result: "goal", ball: "normal", act: "freeze",
        label: "⚠️ LAG SPIKE · 300ms", burst: ["📶", "⚠️"] },
      { id: "aimbot", chance: 0.15, result: "save", ball: "normal", act: "teleport",
        label: "🎯 AIMBOT ACTIVAT", burst: ["🎯", "💻"] },
    ],
    onGoal: { act: "rage", burst: ["⌨️", "🖱️", "💢"] },
    onSave: { act: "dab", burst: ["🏆", "🎮"] },
    lines: {
      save: ["[shouting] GG EZ!", "[laughs] Skill issue, bro.", "[sarcastic] Noob detectat."],
      goal: ["[shouting] LAG! Ha sigut lag!", "[frustrated] Reporta! És hack!", "[frustrated] El servidor va fatal!"],
    },
  },

  boss: {
    skill: 0.65, num: "$", idle: "calm", chain: true,
    kit: { j: "#121212", t: "#f5c542", p: "#1f1f1f", s: "#f5c542" }, guarda: "💰",
    specials: [
      { id: "bribe", chance: 0.22, result: "save", ball: "stopDrop", act: "bribe",
        label: "💸 HA SUBORNAT LA BOLA", burst: ["💸", "💵", "💸", "💵"] },
    ],
    onGoal: { act: "shrug", burst: ["💵"] },
    onSave: { act: "flex", burst: ["💸", "💎"] },
    lines: {
      save: ["[calm] Respect the boss.", "[calm] Aquí no entra ningú sense permís.", "[laughs] You feel me?"],
      goal: ["[calm] Yo... això ho pagaràs.", "[calm] Algú parlarà amb el teu advocat.", "[calm] No passa res. Ho apunto."],
    },
  },

  romantic: {
    skill: 0.5, num: "🌹", idle: "sway",
    kit: { j: "#1a0b0b", t: "#c1121f", p: "#2a0f12", s: "#c1121f" }, guarda: "🌹",
    specials: [
      { id: "velvet", chance: 0.24, result: "miss", ball: "heartOut", act: "wink",
        label: "😏 MIRADA DE VELLUT: LA BOLA S'HA ENAMORAT", burst: ["💋", "❤️", "💋"] },
    ],
    onGoal: { act: "sad", burst: ["🥀", "🥀"] },
    onSave: { act: "kiss", burst: ["❤️", "🌹", "❤️"] },
    lines: {
      save: ["[whispers] Sabia que vindries cap a mi...", "[whispers] Tan previsible... i tan bonic.", "[whispers] Shh... no diguis res."],
      goal: ["[whispers] Has entrat... al meu cor.", "[sighs] Ho has fet amb tanta passió...", "[sad] M'has trencat... la porteria."],
    },
  },

  playboy: {
    skill: 0.45, num: "69", idle: "dance",
    kit: { j: "#8b0a1e", t: "#f5c542", p: "#2a0a10", s: "#f5c542" }, guarda: "🍸",
    specials: [
      { id: "flirt", chance: 0.24, result: "goal", ball: "normal", act: "flirt", prop: "😘",
        label: "😏 ESTAVA LLIGANT AMB LA GRADA", burst: ["💋", "😘"] },
    ],
    onGoal: { act: "shrug", burst: ["🍸"] },
    onSave: { act: "cava", burst: ["🍾", "🥂", "✨", "🍾"] },
    lines: {
      save: ["[laughs] Tranquil·la, princesa, és normal.", "[excited] Cava per a tothom!", "[confident] Irresistible, ho sé."],
      goal: ["[laughs] Estava saludant una fan...", "[frustrated] Ei, no compta, estava ocupat!", "[sighs] Ha sigut un gol per amor."],
    },
  },

  arab: {
    skill: 0.55, num: "👑", idle: "calm", falcon: true,
    kit: { j: "#f4f1ea", t: "#c9a14a", p: "#ffffff", s: "#c9a14a" }, guarda: "🪔",
    specials: [
      { id: "falcon", chance: 0.24, result: "save", ball: "falcon", act: "point",
        label: "🦅 EL FALCÓ HA CAÇAT LA BOLA", burst: ["🪶", "🪶"] },
    ],
    onGoal: { act: "calm", burst: ["🏜️"] },
    onSave: { act: "flex", burst: ["🪙", "👑", "🪙"] },
    lines: {
      save: ["[confident] Inshallah, la bola és meva.", "[excited] Yallah! El Sultà no falla.", "[calm] Tranquils, nois... el Sultà és aquí."],
      goal: ["[sighs] Mektub... estava escrit.", "[calm] Tranquil, khuya... inshallah la següent.", "[sighs] El falcó estava dormint."],
    },
  },

  anime: {
    skill: 0.35, num: "♡", idle: "bounce", bow: true,
    kit: { j: "#ffffff", t: "#ff8fc7", p: "#ff8fc7", s: "#ff8fc7" }, guarda: "🪄",
    specials: [
      { id: "kawaii", chance: 0.26, result: "save", ball: "heartOut", act: "beam",
        label: "✨ RAIG KAWAII", burst: ["💖", "✨", "💗", "✨"] },
    ],
    onGoal: { act: "cry", burst: ["💧", "💧", "😭"] },
    onSave: { act: "peace", burst: ["✨", "💖", "⭐"] },
    lines: {
      save: ["[excited] Yatta!! L'he parat, onii-chan!", "[excited] Kyaa! Soc invencible!", "[excited] Ganbatte, Gerard-chan!"],
      goal: ["[sad] Uwaaa... dolent!", "[pouting] Onii-chan, no siguis dolent!", "[angry] Baka! Baka! Baka!"],
    },
  },

  italia: {
    skill: 0.5, num: "10", idle: "gesture",
    kit: { j: "#2a8a3e", t: "#e63946", p: "#ffffff", s: "#e63946" }, guarda: "🍕",
    specials: [
      { id: "mano", chance: 0.2, result: "save", ball: "stopDrop", act: "mano", prop: "🤌",
        label: "🤌 MA CHE FAI?! LA BOLA S'AVERGONYEIX", burst: ["🤌", "🇮🇹"] },
      { id: "eat", chance: 0.16, result: "goal", ball: "normal", act: "eat",
        label: "🍕 S'HA MENJAT LA GUARDA", burst: ["🍕", "😋"] },
    ],
    onGoal: { act: "mano", burst: ["🤌", "🍝"] },
    onSave: { act: "flex", burst: ["🍕", "🇮🇹", "🍷"] },
    lines: {
      save: ["[confident] Capisci? Questa è casa mia!", "[excited] Mamma mia, che parata!", "[shouting] La famiglia protegeix!"],
      goal: ["[angry] Ma cosa fai?! Vergogna!", "[sighs] Qualcuno dovrà spiegarmi...", "[sad] Mamma mia... che disastro."],
    },
  },

  mariachi: {
    skill: 0.4, num: "🌵", idle: "drunk", stick: "guitar",
    kit: { j: "#141414", t: "#d9d9d9", p: "#141414", s: "#c8873a" }, guarda: "🌮",
    specials: [
      { id: "sombrero", chance: 1, cond: (s) => s.hy > 0.68 && Math.abs(s.hx) < 0.75, result: "save", ball: "normal", act: "hatblock",
        label: "🤠 EL SOMBRERO HO PARA TOT", burst: ["🤠", "🌵"] },
      { id: "tequila", chance: 0.2, result: "goal", ball: "normal", act: "drink", prop: "🥃",
        label: "🥃 ESTAVA FENT UN TEQUILA", burst: ["🥃", "🍋", "🧂"] },
    ],
    onGoal: { act: "drunkfall", burst: ["🥃", "😵"] },
    onSave: { act: "guitar", burst: ["🎸", "🎶", "🌶️"] },
    lines: {
      save: ["[excited] ¡Ándale! ¡Aquí no pasa nada, güey!", "[excited] ¡Ay ay ay, qué paradón!", "[shouting] ¡Que viva el Gerardito!"],
      goal: ["[shouting] ¡No manches, güey!", "[laughs] ¡Otro tequila, por favor!", "[excited] ¡Ay, mamacita, qué golazo!"],
    },
  },
};
