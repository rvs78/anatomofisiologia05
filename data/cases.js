// Encaminador d'idioma: casos de la Farmàcia de guàrdia (data/ca/cases.js · data/es/cases.js).
import { LANG } from '../js/i18n.js';
import * as ca from './ca/cases.js';
import * as es from './es/cases.js';
const M = LANG === 'es' ? es : ca;
export const CASES = M.CASES, FINAL_QUIZ = M.FINAL_QUIZ;
