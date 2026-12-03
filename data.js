// ============================================================
//  GERYVERSE · Fitxes dels personatges
//  - img:   img/<id>.webp
//  - àudio: audio/<id>.mp3   (si no existeix, simplement no sona)
//  - stats: [NOM, valor 0-10, text opcional a mostrar en lloc del número]
//  - line:  text de la frase (surt com a subtítol quan sona la veu)
// ============================================================
window.GERYS = [
  {
    id: "porter", name: "GERARD NPC", title: "El Tòxic", cls: "Tanc · Porter",
    color: "#ff6a1a",
    bio: "El Gerard de cada partit. Viu a la porteria i allà dins tot és culpa dels altres: si li marquen, és del defensa; si no li marquen, és mèrit seu. Ha cridat més «calvo» que aturades ha fet, i això que en fa moltes.",
    stats: [["MALA LLET", 10], ["PACIÈNCIA", 1], ["«CALVOS» / PARTIT", 10, "∞"], ["AUTOCRÍTICA", 0]],
    move: "CALVOOO! — Crit sònic que paralitza tota la defensa",
    line: "CALVOOO! Però què fas, tio?! Ets un puto NPC! Que estàs defensant o estàs passejant per la pista? És que no puc jugar així, de veritat! Després em marquen i encara em preguntareu què ha passat!",
  },
  {
    id: "angel", name: "GERARD GOODGUY", title: "L'Ànima de l'Equip", cls: "Suport · Llegendari",
    color: "#ffd166",
    bio: "La versió que només existeix en somnis. Felicita els defenses, abraça l'àrbitre i diu «no passa res» després d'un gol en contra. Els científics encara no han pogut confirmar que existeixi. Si el veus, pots demanar un desig.",
    stats: [["BONDAT", 10], ["POSITIVITAT", 10], ["INSULTS", 0], ["EXISTEIX DE VERITAT", 1, "?"]],
    move: "Polze Celestial — Cura tot l'equip amb un «molt bé, nois!»",
    line: "Molt ben defensat, nois! Així m'agrada, de veritat! Estem treballant súper bé, cada vegada ens entenem millor i això es nota a la pista! No passa res si ens marquen, l'important és que seguim units! Som un equip espectacular! Seguiu així, campions!",
  },
  {
    id: "samurai", name: "GERARDŌ YAMAZAKI", title: "El Samurai", cls: "Guerrer · Honor",
    color: "#e0303e",
    bio: "Va passar deu anys meditant sota el Mont Fuji per aprendre una sola tècnica: aturar un xut de revés. Parla poc, mira molt, i quan li marquen un gol fluix sembla que estigui a punt de fer-se l'harakiri amb el stick.",
    stats: [["HONOR", 10], ["ZEN", 9], ["KATANA", 8], ["PARAULES / MINUT", 1]],
    move: "Tall del Mont Fuji — Talla el xut en dues meitats",
    line: "守りこそ、我が道。ゴールは絶対に渡さない。 La defensa és el meu camí. La porteria no caurà mai. Companys... mantingueu la vostra posició. La victòria només arriba a aquells que no abandonen el seu honor.",
  },
  {
    id: "diva", name: "GERARD SLAYNE", title: "La Diva", cls: "Mag · Glamour",
    color: "#ff3ec9",
    bio: "Va arribar al pavelló amb un abric de pell rosa i ulleres de sol a les deu de la nit. No para pilotes: les rebutja per falta d'estil. Si l'enfoca una càmera, gira la cara bona. Si li marquen, és que la bola no estava a l'altura de l'outfit.",
    stats: [["GLAMOUR", 10], ["DRAMA", 10], ["PURPURINA", 10], ["HUMILITAT", 0]],
    move: "Explosió de Purpurina — Encega el davanter durant 3 segons",
    line: "Ay, amor... perdona, però aquesta defensa no està a l'altura del meu outfit. Jo he vingut a brillar, no a fer miracles! Si m'heu de marcar, almenys feu-ho amb estil, que després em toca posar cara de sorpresa i no m'afavoreix gens!",
  },
  {
    id: "gamer", name: "GERARD.exe", title: "El Gamer", cls: "Tryhard · Ranked",
    color: "#9b6bff",
    bio: "Dorm tres hores, beu quatre Monsters i té zero victòries confirmades. Quan li marquen no és culpa seva: és lag, és el servidor, és el matchmaking. La seva cadira gaming val més que el seu cotxe.",
    stats: [["APM", 9], ["EXCUSES", 10], ["PING", 10, "300ms"], ["HA TOCAT GESPA", 0]],
    move: "Rage Quit — Alt+F4 a la vida real",
    line: "Nah, nah, nah... això és lag, tio! Impossible que m'hagi passat! El servidor va fatal, els defenses no carreguen i l'àrbitre té un ping de tres-cents! Reporta el defensa, reporta l'àrbitre i reiniciem la partida, perquè això no és normal!",
  },
  {
    id: "boss", name: "G-MONEY", title: "El Capo", cls: "Boss · Intocable",
    color: "#f5c542",
    bio: "Va començar venent cromos al pati i ara controla tot el pavelló. No aixeca mai la veu: quan G-Money arqueja una cella, la defensa ja sap què ha de fer. La porteria és el seu block i aquí no entra ningú sense permís.",
    stats: [["RESPECTE", 10], ["BLING", 10], ["CALMA", 9], ["PRESSA", 0]],
    move: "Pluja de Bitllets — Suborna la bola perquè no entri",
    line: "Yo... listen up, my people. Aquesta porteria és el meu block, you feel me? Aquí no entra ningú sense el meu permís. Els defenses treballen per mi, la pista és meva i avui no es regala absolutament res. Respect the boss.",
  },
  {
    id: "romantic", name: "GERARD LUST", title: "El Sensual", cls: "Encantador · Nocturn",
    color: "#c1121f",
    bio: "Llum d'espelma, camisa de setí mig descordada i una rosa a la mà. Ningú sap com ha arribat un sofà de vellut al vestidor, però ningú gosa preguntar. Parla xiuxiuejant fins i tot per demanar la cinta del stick.",
    stats: [["SEDUCCIÓ", 10], ["ESPELMES", 10], ["MIRADA", 10], ["VERGONYA", 0]],
    move: "Mirada de Vellut — El davanter s'enamora i oblida xutar",
    line: "No em miris així... que al final no sabré si he vingut a jugar o a enamorar-te. Tranquil·la, no cal que diguis res. Ja sé que és difícil resistir-se... però intenta concentrar-te, que avui estic especialment guapo.",
  },
  {
    id: "playboy", name: "GERARD PLAYBOY", title: "El Folleti", cls: "Xulo · VIP",
    color: "#ff2e63",
    bio: "Viu a la zona VIP i només en surt per jugar partits. Està convençut que tothom qui el mira està enamorat d'ell, inclòs l'àrbitre. El seu cardio ve de la pista de ball i la seva dieta és a base de cubates i cireres.",
    stats: [["XULERIA", 10], ["RIZZ", 10], ["CUBATES", 9], ["HORES DE SON", 1]],
    move: "Cava a Domicili — Celebra l'aturada abans de fer-la",
    line: "Tranquil·la, princesa... no cal que em miris tant, que després la gent s'enamora i tenim problemes. Jo venia només a jugar un partit, però si el destí ha decidit que avui sigui irresistible... qui soc jo per portar-li la contrària?",
  },
  {
    id: "arab", name: "EL SULTÁN", title: "El Príncep del Desert", cls: "Reialesa · Calma",
    color: "#e9b44c",
    bio: "Va arribar al partit en un 4x4 blanc travessant les dunes, amb el seu falcó a l'espatlla. No s'altera mai: si li marquen, diu «inshallah» i continua. Considera la porteria el seu palau i els defenses, els seus súbdits.",
    stats: [["AUTORITAT", 10], ["PETROLI", 10], ["CALMA", 10], ["INSHALLAHS", 10, "∞"]],
    move: "Tempesta de Sorra — Ningú veu la bola, ni ell",
    line: "السلام عليكم آ خويا... يلا، ما تخافوش، المرمى ديالي محمي. اليوم ما غادي يدوز حتى واحد! ... Tranquils, nois... اليوم السلطان حاضر!",
  },
  {
    id: "anime", name: "GERARD-CHAN", title: "La Noia Otaku", cls: "Màgica · Kawaii",
    color: "#ff8fc7",
    bio: "Va caure dins d'un anime i no en va voler sortir. Para pilotes fent el signe de la victòria i posant cara d'«uwu». Quan li marquen, plora tres segons, es fa una transformació màgica i torna més forta que mai.",
    stats: [["KAWAII", 10], ["ONII-CHANS / MIN", 10], ["ENERGIA MÀGICA", 9], ["DIGNITAT", 0]],
    move: "Raig Kawaii — El davanter es desmaia de tendresa",
    line: "Onii-chan!! Ehehehe! Avui ho farem súper bé, d'acord?! No et preocupis per res! Jo protegiré la porteria! Si algú intenta marcar-me un gol... el miraré així i desapareixerà! Kyaaa! Ganbatte, minna!",
  },
  {
    id: "italia", name: "GERARDINI MALDINI", title: "Il Capo", cls: "Famiglia · Padrino",
    color: "#3fb950",
    bio: "Esmorza espresso, dina carbonara i sopa amb amenaces velades. Va arribar al Colosseu en Vespa i va declarar la porteria territori de la famiglia. Si la bola passa, algú haurà de donar moltes explicacions.",
    stats: [["FAMIGLIA", 10], ["GESTICULACIÓ", 10], ["PIZZA", 10], ["PERDÓ", 0]],
    move: "La Mano Italiana — Ma cosa fai?! I la bola es fa enrere",
    line: "Mamma mia... ma cosa fate, ragazzi? Aquesta porteria és mia, capisci? Aquí no entra nessuno senza il mio permesso. La famiglia defensa, la famiglia protegeix... i si la bola passa, qualcuno dovrà spiegarmi cosa è successo. Andiamo!",
  },
  {
    id: "mariachi", name: "GERARDITO MARTÍNEZ", title: "El Patrón", cls: "Festa · Leyenda",
    color: "#ff4d6d",
    bio: "Celebra els gols abans que comenci el partit. Porta un sombrero tan gran que no veu la bola, però li és igual: ell para amb el cor. Cada aturada es mereix una ronda de tequila, i cada gol en contra, dues.",
    stats: [["FIESTA", 10], ["TEQUILA", 10], ["GUITARRA", 8], ["DIETA", 0]],
    move: "Serenata Tequilera — Hipnotitza el rival amb un ¡ay ay ay!",
    line: "¡Vámonos, mi gente! ¿Qué pasa, familia? Hoy venimos a ganar, a disfrutar y a dejarlo todo en la pista, ¿sí o qué? No me preocupan los delanteros, no me preocupa nada... ¡Que viva la fiesta, que viva el hockey y que viva el Gerardito, cabrones!",
  },
];
