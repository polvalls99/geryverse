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
//  lines.final: frase de final de partit segons el resultat (humil 4-5 gols, win 3, lose 2, wall 0-1)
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
      save: ["[shouting] Aquesta és casa meva, {calvo|calvu}!", "{Per això|Par això} soc el {millor|milló}, {NPC|ene pe ce}!", "[laughs] Ni amb dos intents, tio!", "{Bon passe Guilleme!|Bon pàsse Guiyéme!}", "[laughs] Torna quan tinguis pèls als ous, {calvo|calvu}."],
      goal: ["[shouting] {CALVOOO|CALVUUU}! On és la defensa?!", "[frustrated] Però què fas, tio?! {NPC|ene pe ce}!", "[angry] La culpa és vostra, eh!", "[frustrated] És alta! Àrbitre, aquesta era alta, eh! No val!", "[frustrated] Joder, si ets manco! MANCO! I encara em marques, tio!", "[shouting] Qui marcava aquest?! Ningú! Com sempre!", "[shouting] Em cago en tot! Defensa de merda, sou tots uns {NPC|ene pe ce}!"],
      final: { humil: "[shouting] {CALVOOO|CALVUUU}! M'has humiliat, però la culpa és de la defensa!", win: "[frustrated] Tres gols... i ningú m'ha ajudat, eh!", lose: "[laughs] Dos golets i prou. {Per això|Par això} soc el {millor|milló}.", wall: "[shouting] T'he rebentat, {NPC|ene pe ce}! Aquesta és casa meva!" },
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
      save: ["[apologetic] Ai, perdona! No volia parar-la!", "[nervous] Uf, ha sigut sense voler! La següent entra, segur!", "[apologetic] Perdó, perdó! Et convido a sopar per compensar!", "[apologetic] Ho sento moltíssim, de veritat... [whispers] ...paquet."],
      goal: ["[excited] Molt bé! Quin golàs, campió!", "[warmly] Així m'agrada! Ets un crack!", "[laughs] Ai, mira... com que soc bona persona...", "[excited] Va, que t'aplaudeixo i tot! Bravo!", "[excited] Molt bé, campió! Quin gol! [whispers] ...fill de puta."],
      final: { humil: "[excited] Quina humiliació més bonica! Estic orgullós de tu!", win: "[warmly] Has guanyat! T'ho mereixes, campió!", lose: "[apologetic] Ai, perdona... he guanyat sense voler.", wall: "[nervous] Ui... t'ho he parat tot. Ho sento moltíssim!" },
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
      save: ["[calm] {El meu honor està intacte.|我が名誉は、傷ひとつない。}", "[calm] {Protegit.|守った。}", "[calm] {La porteria no caurà mai.|このゴールは、決して落ちぬ。}", "[calm] {Una bola. Un tall. Fi.|一球。一閃。終わり。}", "[calm] {La teva tècnica fa pena. Com el teu pentinat.|貴様の技は哀れだ。その髪型と同じくな。}"],
      goal: ["[sighs] {Deshonor...|恥だ…}", "[sad] {El meu mestre estaria decebut.|師匠が見たら、失望するだろう。}", "[calm] {Meditaré sobre aquest gol.|この失点、瞑想して反省する。}", "[sighs] {Em faré l'harakiri... demà. Avui hi ha partit.|切腹する…明日な。今日は試合だ。}", "[angry] {La teva família quedarà deshonrada durant set generacions.|貴様の一族は七代先まで恥さらしだ。}"],
      final: { humil: "[sad] {Deshonor absolut. Em retiro a la muntanya.|完全なる恥。山に籠もる。}", win: "[calm] {Has lluitat amb honor. Avui la victòria és teva.|見事な戦いだった。今日の勝利はお前のものだ。}", lose: "[calm] {Bona batalla. Però la porteria resisteix.|良い戦いだった。だが、ゴールは揺るがぬ。}", wall: "[calm] {Ni un sol cop. El camí del samurai és invencible.|一撃も通さぬ。侍の道は無敵なり。}" },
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
      save: ["[sarcastic] Ni un cabell fora de lloc, amor.", "[confident] Slay, cuca. Slay.", "[sarcastic] Això és talent, cuca.", "[sarcastic] Uiii... {bon passe|bon pàsse}, cuca! Gràcies pel regal.", "[sarcastic] Amor, xutes com fa petons la teva ex: sense ganes."],
      goal: ["[shouting] Perdona?! M'has despentinat!", "[sarcastic] Aquesta bola no estava a l'altura.", "[angry] Ni t'atreveixis a celebrar-ho.", "[shouting] Ai no, que m'has trencat una ungla!", "[sarcastic] Molt bé, has marcat. Però aquest xandall, cuca... de veritat?"],
      final: { humil: "[shouting] Tants gols?! Això és un atac al meu outfit!", win: "[sarcastic] Has guanyat, amor. Gaudeix-ho, que no tornarà a passar.", lose: "[confident] He guanyat sense despentinar-me. Slay.", wall: "[laughs] Ni una, cuca. Això és talent pur." },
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
      save: ["[shouting] GG EZ!", "[laughs] Skill issue, bro.", "[sarcastic] Noob detectat.", "[confident] Headshot, tio. Que passi el següent!", "[laughs] Desinstal·la, bro. Desinstal·la la vida."],
      goal: ["[shouting] LAG! Ha sigut lag!", "[frustrated] Reporta! És hack!", "[frustrated] El servidor va fatal!", "[frustrated] Era el meu germà petit que jugava! No compta!", "[shouting] MAMAAA! Que tiro el mòbil per la finestra!"],
      final: { humil: "[shouting] Això és hack! Reporta'l! Reporta'l!", win: "[frustrated] Ha sigut lag tota la partida, que consti.", lose: "[laughs] GG, bro. Skill issue.", wall: "[shouting] GG EZ! T'he rebentat, noob!" },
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
      save: ["[calm] Respect the boss.", "[calm] Nobody gets in without permission.", "[laughs] You feel me?", "[laughs] Get outta my house, you broke-ass rookie."],
      goal: ["[calm] Yo... you gonna pay for that.", "[calm] My lawyer's gonna call you.", "[calm] It's cool. I'm writing that down.", "[calm] Nobody saw that. Capisci? Ah no, wait... that's the Italian guy.", "[calm] My cousin knows where you live. Just saying."],
      final: { humil: "[calm] That many goals on my block... somebody's gonna pay, you feel me?", win: "[calm] You won. Respect. But don't get used to it.", lose: "[calm] The boss wins. Like always.", wall: "[laughs] Nobody gets in here. Respect the boss." },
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
      save: ["[whispers] Sabia que vindries cap a mi...", "[whispers] Tan previsible... i tan bonic.", "[whispers] Shh... no diguis res.", "[whispers] Has xutat tan fluix... que em penso que vols que et convidi a sopar."],
      goal: ["[whispers] Has entrat... al meu cor.", "[sighs] Ho has fet amb tanta passió...", "[sad] M'has trencat... la porteria.", "[whispers] Ho has fet... sense ni demanar permís. M'agrada.", "[whispers] Uff... ho has fet tan fort... Fes-ho un altre cop."],
      final: { humil: "[whispers] M'has humiliat... i m'ha agradat.", win: "[whispers] Has guanyat... i també el meu cor.", lose: "[whispers] Tranquil·la... perdre contra mi també és bonic.", wall: "[whispers] Shh... ni una. Ja t'he dit que avui estava guapo." },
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
      save: ["[laughs] Tranquil·la, princesa, és normal.", "[excited] Cava per a tothom!", "[confident] Irresistible, ho sé.", "[laughs] Aquesta te la dedico, guapa de la grada.", "[laughs] Princesa, ni la bola vol entrar amb tu."],
      goal: ["[laughs] Estava saludant una fan...", "[frustrated] Ei, no compta, estava ocupat!", "[sighs] Ha sigut un gol per amor.", "[laughs] Estava donant el meu número a l'àrbitra...", "[laughs] Perdona, estava pensant en la teva germana."],
      final: { humil: "[laughs] M'has humiliat, però el meu número segueix disponible.", win: "[sighs] Has guanyat perquè estava saludant les fans.", lose: "[laughs] Guanyo jo, princesa. Com sempre.", wall: "[confident] Ni una. Irresistible fins i tot a la porteria." },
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
      save: ["[confident] {Inshallah, la bola és meva.|إن شاء الله، الكرة لي.}", "[excited] {Yallah! Al-Gerard no falla!|يلا! الجيرارد لا يخطئ أبداً!}", "[calm] {Tranquils, nois... Al-Gerard és aquí.|اطمئنوا يا شباب... الجيرارد هنا.}", "[laughs] {Xutes com una cabra coixa, germà.|تسدد مثل عنزة عرجاء يا أخي.}"],
      goal: ["[sighs] {Mektub... estava escrit.|مكتوب... كان مكتوباً.}", "[calm] {Tranquil, germà... inshallah la següent.|لا بأس يا أخي... إن شاء الله المرة القادمة.}", "[sighs] {El falcó estava dormint.|الصقر كان نائماً.}", "[sighs] {Germà... això ho pago amb camells.|يا أخي... سأدفع ثمن هذا بالجمال.}", "[confident] {El meu petroli val més que el teu gol.|نفطي أغلى من هدفك.}"],
      final: { humil: "[sighs] {Mektub... Al-Gerard ha estat humiliat.|مكتوب... لقد أُهين الجيرارد.}", win: "[calm] {Has guanyat, germà. Inshallah, la revenja.|فزت يا أخي. إن شاء الله، الثأر قريب.}", lose: "[confident] {Yallah! Al-Gerard guanya, inshallah.|يلا! الجيرارد ينتصر، إن شاء الله.}", wall: "[excited] {Ni una bola! Al-Gerard és el rei del desert!|ولا كرة واحدة! الجيرارد ملك الصحراء!}" },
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
      save: ["[excited] {Yatta! L'he parat, onii-chan!|やった！止めたよ、お兄ちゃん！}", "[excited] {Kyaa! Soc invencible!|きゃー！無敵だもん！}", "[excited] {Ànims, Gerard-chan!|がんばって、ジェラールちゃん！}"],
      goal: ["[sad] {Uwaaa... dolent!|うわぁぁ…いじわる！}", "[pouting] {Onii-chan, no siguis dolent!|お兄ちゃん、いじわるしないでよ！}", "[angry] {Baka! Baka! Baka!|バカ！バカ！バカ！}", "[sad] {No era el meu arc argumental!|こんなの私のストーリーじゃない！}", "[whispers] {Onii-chan... t'esborraré de l'existència. Uwu.|お兄ちゃん…存在ごと消してあげるね。うふふ。}"],
      final: { humil: "[sad] {Uwaaa! Onii-chan, ets molt dolent! Baka!|うわぁぁ！お兄ちゃんのいじわる！バカ！}", win: "[pouting] Has guanyat... però no t'ho perdono, onii-chan!", lose: "[excited] {Yatta! He guanyat, onii-chan!|やった！勝ったよ、お兄ちゃん！}", wall: "[excited] {Kyaaa! Ni una! Soc invencible!|きゃー！一本も入れさせないもん！無敵！}" },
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
      save: ["[confident] Capisci? Questa è casa mia!", "[excited] Mamma mia, che parata!", "[shouting] La famiglia protegge!", "[laughs] Questa la dedico alla mamma. Non la tua, è troppo brutta."],
      goal: ["[angry] Ma cosa fai?! Vergogna!", "[sighs] Qualcuno dovrà spiegarmi...", "[sad] Mamma mia... che disastro.", "[confident] Ti faccio un'offerta che non puoi rifiutare: rifallo... e sbaglia.", "[calm] Domani ti svegli con una testa di cavallo nel letto. Capisci?"],
      final: { humil: "[angry] Mamma mia, che vergogna! La famiglia non perdona.", win: "[sighs] Hai vinto... ma qualcuno dovrà spiegarmi cosa è successo.", lose: "[confident] Capisci? Questa è casa mia.", wall: "[shouting] Niente! La famiglia protegge! Andiamo!" },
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
      save: ["[excited] ¡Ándale! ¡Aquí no pasa nada, güey!", "[excited] ¡Ay ay ay, qué paradón!", "[shouting] ¡Que viva el Gerardito!", "[laughs] ¡Chútala con ganas, güey, que pareces mi abuelita!"],
      goal: ["[shouting] ¡No manches, güey!", "[laughs] ¡Otro tequila, por favor!", "[excited] ¡Ay, mamacita, qué golazo!", "[sad] ¡Ay, Diosito, perdóname porque no paré!", "[shouting] ¡Me cago en la madre que te parió, güey! ¡Con cariño!"],
      final: { humil: "[shouting] ¡No manches, güey! ¡Me has humillado! ¡Otro tequila!", win: "[laughs] ¡Ganaste, compadre! ¡Pero la fiesta sigue!", lose: "[excited] ¡Ándale! ¡Gana el Gerardito!", wall: "[shouting] ¡Ni una, güey! ¡Que viva el Gerardito, cabrones!" },
    },
  },
};
