// Encaminador d'idioma: glossari (data/ca/glossary.js · data/es/glossary.js).
import { LANG } from '../js/i18n.js';
import * as ca from './ca/glossary.js';
import * as es from './es/glossary.js';
export const GLOSSARY = LANG === 'es' ? es.GLOSSARY : ca.GLOSSARY;
