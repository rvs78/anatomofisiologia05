// Resultats d'aprenentatge, criteris d'avaluació, rúbrica i indicadors (spec §4).
export const RA = {
  RA1: { short: 'RA1', name: 'Organització del cos humà', color: '#2a5caa', icon: 'cell' },
  RA2: { short: 'RA2', name: 'Topografia corporal', color: '#6b3fa0', icon: 'body' },
  RA3: { short: 'RA3', name: 'La malaltia', color: '#9c3d10', icon: 'pulse' },
  RA4: { short: 'RA4', name: 'Els sentits i la pell', color: '#0b7a83', icon: 'eye' },
};

export const CA = {
  '1a': "Jerarquia de cèl·lula a sistema",
  '1b': "Estructura cel·lular",
  '1c': "Fisiologia cel·lular",
  '1d': "Tipus de teixits",
  '1e': "Característiques dels teixits",
  '1f': "Sistemes de l'organisme i composició",
  '2a': "Posició anatòmica",
  '2b': "Plans anatòmics",
  '2c': "Terminologia de posició i direcció",
  '2d': "Regions corporals",
  '2e': "Cavitats corporals",
  '3a': "Concepte de malaltia",
  '3b': "Procés dinàmic de la malaltia",
  '3c': "Elements constitutius de la patologia",
  '3d': "Fases de la malaltia",
  '3e': "Incidències en el curs de la malaltia",
  '3f': "Activitats clíniques (diagnòstic, pronòstic, tractament)",
  '3g': "Terminologia patològica bàsica",
  '4b': "Activitat nerviosa i sensorial",
  '4c': "Bases anatomofisiològiques dels sentits",
  '4d': "Manifestacions i malalties dels sentits",
  '4m': "Estructura i malalties de la pell",
};
export const raOf = ca => (ca ? 'RA' + String(ca)[0] : null);

export const LEVELS = [
  { id: 'AE', name: 'Assoliment excel·lent', min: 0.9, color: '#1f8a4c' },
  { id: 'AN', name: 'Assoliment notable', min: 0.75, color: '#2a7fa8' },
  { id: 'AS', name: 'Assoliment satisfactori', min: 0.5, color: '#b07a00' },
  { id: 'NA', name: 'No assolit', min: 0, color: '#c0392b' },
];
export const levelFor = acc => acc == null ? null : LEVELS.find(l => acc >= l.min);

export const RUBRIC = [
  { id: 'C1', name: 'Organització del cos humà', src: 'RA1', desc: {
    AE: 'Relaciona estructura i funció de cèl·lules i teixits sense errors.', AN: 'Errors puntuals en orgànuls o teixits.',
    AS: 'Reconeix els nivells d\'organització però confon funcions.', NA: 'No relaciona estructura i funció.' } },
  { id: 'C2', name: 'Topografia corporal', src: 'RA2', desc: {
    AE: 'Localitza regions i aplica plans i termes de direcció amb precisió.', AN: 'Algun error de lateralitat o de terme.',
    AS: 'Localitza les regions principals.', NA: 'No localitza ni aplica la terminologia.' } },
  { id: 'C3', name: 'La malaltia', src: 'RA3', desc: {
    AE: 'Distingeix signe i símptoma, fases, causes i terminologia en context.', AN: 'Errors puntuals de terminologia.',
    AS: 'Coneix els conceptes però no sempre els aplica.', NA: 'Confon els conceptes bàsics.' } },
  { id: 'C4', name: 'Els sentits i la pell', src: 'RA4', desc: {
    AE: 'Relaciona estructura, funció i patologia de cada sentit.', AN: 'Errors puntuals.',
    AS: 'Identifica estructures però no sempre les patologies.', NA: 'No reconeix estructures ni patologies.' } },
  { id: 'C5', name: 'Actuació al taulell', src: 'A', desc: {
    AE: 'Pregunta el que cal, reconeix els signes d\'alarma i deriva sempre que toca.', AN: 'Alguna decisió millorable.',
    AS: 'Diverses decisions millorables, cap de perillosa.', NA: 'Decisions perilloses o anamnesi inadequada.' } },
  { id: 'C6', name: 'Comunicació i argumentació', src: 'W', desc: {
    AE: 'Respostes completes, ordenades i amb terminologia precisa.', AN: 'Respostes correctes amb algun buit.',
    AS: 'Respostes parcials.', NA: 'Respostes absents o incorrectes.' } },
  { id: 'C7', name: 'Cooperació', src: 'coop', desc: {
    AE: 'Consulta i ajuda els companys; coavaluació argumentada.', AN: 'Consulta o ajuda de manera puntual.',
    AS: 'Coavaluació sense altres evidències.', NA: 'Cap evidència.' } },
];

export const WEIGHTS = { K: 0.6, A: 0.25, W: 0.15 };

export const PROPOSALS = {
  P1: { id: 'P1', name: 'Farmàcia de guàrdia', tag: 'Simulador conversacional', minutes: 110, color: '#1f8a4c',
    blurb: 'Fas de tècnic o tècnica al taulell. Arriben vuit pacients amb consultes reals: els escoltes, preguntes, localitzes el problema, l\'analitzes i decideixes si aconselles o derives.' },
  P2: { id: 'P2', name: 'Expedició pel cos', tag: 'Recorregut gamificat per fases', minutes: 110, color: '#22194d',
    blurb: 'Viatja de la cèl·lula als sentits en cinc parades. A cada estació tens una fitxa, una càpsula de vídeo i cinc reptes per guanyar la insígnia.' },
};

export const TIPS = [
  ['Respon abans de mirar la fitxa', 'Recordar costa més que llegir, però és el que fa que s\'aprengui. La fitxa és per quan t\'encallis.'],
  ['Consulta abans de fer servir la pista', 'Pregunta qui té el teu mateix número de taula. Registra la consulta: compta per a la rúbrica de cooperació i no resta punts.'],
  ['Llegeix la retroacció dels errors', 'Cada error explica per què. És el moment en què aprens més.'],
  ['Escriu les respostes obertes com si parlessis al pacient', 'Frases curtes, paraules tècniques ben fetes servir i una idea per frase.'],
  ['Al taulell, la seguretat és el primer', 'Si hi ha un signe d\'alarma, es deriva. El tècnic no diagnostica ni recepta.'],
];
