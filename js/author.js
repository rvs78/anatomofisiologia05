// Autoria de l'aplicació (pantalla inicial, informe i peu).
import { L } from './i18n.js';

export const AUTHOR = {
  name: 'Rubén Vallejo Sáez',
  school: 'ISVH',
  email: 'ruben.vallejo@isvh.cat',
};

/** Línia d'autor amb enllaç de correu, per a les pantalles d'entrada. */
export function authorLine() {
  return `<p class="author small">${L('Aplicació creada per', 'Aplicación creada por')} <b>${AUTHOR.name}</b> · ${L('Institut FP Sanitària Vall d’Hebron', 'Institut FP Sanitària Vall d’Hebron')} (${AUTHOR.school}) · <a href="mailto:${AUTHOR.email}">${AUTHOR.email}</a></p>`;
}
