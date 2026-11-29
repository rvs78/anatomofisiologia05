// Encaminador d'idioma: currículum, rúbrica i propostes (data/ca/curriculum.js · data/es/curriculum.js).
import { LANG } from '../js/i18n.js';
import * as ca from './ca/curriculum.js';
import * as es from './es/curriculum.js';
const M = LANG === 'es' ? es : ca;
export const RA = M.RA, CA = M.CA, raOf = M.raOf, LEVELS = M.LEVELS, levelFor = M.levelFor, RUBRIC = M.RUBRIC, WEIGHTS = M.WEIGHTS, PROPOSALS = M.PROPOSALS, TIPS = M.TIPS;
