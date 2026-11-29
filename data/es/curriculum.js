// Resultados de aprendizaje, criterios de evaluación, rúbrica e indicadores (spec §4). Versión en castellano.
export const RA = {
  RA1: { short: 'RA1', name: 'Organización del cuerpo humano', color: '#2a5caa', icon: 'cell' },
  RA2: { short: 'RA2', name: 'Topografía corporal', color: '#6b3fa0', icon: 'body' },
  RA3: { short: 'RA3', name: 'La enfermedad', color: '#9c3d10', icon: 'pulse' },
  RA4: { short: 'RA4', name: 'Los sentidos y la piel', color: '#0b7a83', icon: 'eye' },
};

export const CA = {
  '1a': 'Jerarquía de célula a sistema',
  '1b': 'Estructura celular',
  '1c': 'Fisiología celular',
  '1d': 'Tipos de tejidos',
  '1e': 'Características de los tejidos',
  '1f': 'Sistemas del organismo y composición',
  '2a': 'Posición anatómica',
  '2b': 'Planos anatómicos',
  '2c': 'Terminología de posición y dirección',
  '2d': 'Regiones corporales',
  '2e': 'Cavidades corporales',
  '3a': 'Concepto de enfermedad',
  '3b': 'Proceso dinámico de la enfermedad',
  '3c': 'Elementos constitutivos de la patología',
  '3d': 'Fases de la enfermedad',
  '3e': 'Incidencias en el curso de la enfermedad',
  '3f': 'Actividades clínicas (diagnóstico, pronóstico, tratamiento)',
  '3g': 'Terminología patológica básica',
  '4b': 'Actividad nerviosa y sensorial',
  '4c': 'Bases anatomofisiológicas de los sentidos',
  '4d': 'Manifestaciones y enfermedades de los sentidos',
  '4m': 'Estructura y enfermedades de la piel',
};
export const raOf = ca => (ca ? 'RA' + String(ca)[0] : null);

export const LEVELS = [
  { id: 'AE', name: 'Logro excelente', min: 0.9, color: '#1f8a4c' },
  { id: 'AN', name: 'Logro notable', min: 0.75, color: '#2a7fa8' },
  { id: 'AS', name: 'Logro satisfactorio', min: 0.5, color: '#b07a00' },
  { id: 'NA', name: 'No logrado', min: 0, color: '#c0392b' },
];
export const levelFor = acc => acc == null ? null : LEVELS.find(l => acc >= l.min);

export const RUBRIC = [
  { id: 'C1', name: 'Organización del cuerpo humano', src: 'RA1', desc: {
    AE: 'Relaciona estructura y función de células y tejidos sin errores.', AN: 'Errores puntuales en orgánulos o tejidos.',
    AS: 'Reconoce los niveles de organización pero confunde funciones.', NA: 'No relaciona estructura y función.' } },
  { id: 'C2', name: 'Topografía corporal', src: 'RA2', desc: {
    AE: 'Localiza regiones y aplica planos y términos de dirección con precisión.', AN: 'Algún error de lateralidad o de término.',
    AS: 'Localiza las regiones principales.', NA: 'No localiza ni aplica la terminología.' } },
  { id: 'C3', name: 'La enfermedad', src: 'RA3', desc: {
    AE: 'Distingue signo y síntoma, fases, causas y terminología en contexto.', AN: 'Errores puntuales de terminología.',
    AS: 'Conoce los conceptos pero no siempre los aplica.', NA: 'Confunde los conceptos básicos.' } },
  { id: 'C4', name: 'Los sentidos y la piel', src: 'RA4', desc: {
    AE: 'Relaciona estructura, función y patología de cada sentido.', AN: 'Errores puntuales.',
    AS: 'Identifica estructuras pero no siempre las patologías.', NA: 'No reconoce estructuras ni patologías.' } },
  { id: 'C5', name: 'Actuación en el mostrador', src: 'A', desc: {
    AE: 'Pregunta lo necesario, reconoce los signos de alarma y deriva siempre que corresponde.', AN: 'Alguna decisión mejorable.',
    AS: 'Varias decisiones mejorables, ninguna peligrosa.', NA: 'Decisiones peligrosas o anamnesis inadecuada.' } },
  { id: 'C6', name: 'Comunicación y argumentación', src: 'W', desc: {
    AE: 'Respuestas completas, ordenadas y con terminología precisa.', AN: 'Respuestas correctas con alguna laguna.',
    AS: 'Respuestas parciales.', NA: 'Respuestas ausentes o incorrectas.' } },
  { id: 'C7', name: 'Cooperación', src: 'coop', desc: {
    AE: 'Consulta y ayuda a los compañeros; coevaluación argumentada.', AN: 'Consulta o ayuda de forma puntual.',
    AS: 'Coevaluación sin otras evidencias.', NA: 'Ninguna evidencia.' } },
];

export const WEIGHTS = { K: 0.6, A: 0.25, W: 0.15 };

export const PROPOSALS = {
  P1: { id: 'P1', name: 'Farmacia de guardia', tag: 'Simulador conversacional', minutes: 110, color: '#1f8a4c',
    blurb: 'Haces de técnico o técnica en el mostrador. Llegan ocho pacientes con consultas reales: los escuchas, preguntas, localizas el problema, lo analizas y decides si aconsejas o derivas.' },
  P2: { id: 'P2', name: 'Expedición por el cuerpo', tag: 'Recorrido gamificado por fases', minutes: 110, color: '#22194d',
    blurb: 'Viaja de la célula a los sentidos en cinco paradas. En cada estación tienes una ficha, una cápsula de vídeo y cinco retos para ganar la insignia.' },
};

export const TIPS = [
  ['Responde antes de mirar la ficha', 'Recordar cuesta más que leer, pero es lo que hace que se aprenda. La ficha es para cuando te atasques.'],
  ['Consulta antes de usar la pista', 'Pregunta quién tiene tu mismo número de mesa. Registra la consulta: cuenta para la rúbrica de cooperación y no resta puntos.'],
  ['Lee la retroalimentación de los errores', 'Cada error explica por qué. Es el momento en que más aprendes.'],
  ['Escribe las respuestas abiertas como si hablaras al paciente', 'Frases cortas, palabras técnicas bien usadas y una idea por frase.'],
  ['En el mostrador, la seguridad es lo primero', 'Si hay un signo de alarma, se deriva. El técnico no diagnostica ni receta.'],
];
