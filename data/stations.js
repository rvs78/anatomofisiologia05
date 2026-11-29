// Encaminador d'idioma: estacions de l'Expedició pel cos (data/ca/stations.js · data/es/stations.js).
import { LANG } from '../js/i18n.js';
import * as ca from './ca/stations.js';
import * as es from './es/stations.js';
const M = LANG === 'es' ? es : ca;
export const STATIONS = M.STATIONS, BOSS = M.BOSS;
