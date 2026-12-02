import { esc } from '../../ui/html.js';
import { NUEVO_CHAT, SKILLS } from './constantes.js';

export const marcoHtml = ({ saludo, alCerrar }) => `<div class="cv-bg" aria-hidden="true"><i></i><i></i><i></i></div><div class="cv" data-marca="conversacion"><div class="cv-thread"></div><div class="cv-empty" data-marca="saludo-de-la-conversacion">${esc(saludo)}</div></div>${alCerrar ? NUEVO_CHAT : ''}<div class="cv-dock" data-marca="muelle"></div>`;

export const pieHtml = ({ alPedirSkills }) => `<div class="cv-foot"><span class="cv-foot-hint">Enter envía · Shift+Enter, salto de línea</span><span class="cv-foot-mid">${alPedirSkills ? SKILLS : ''}</span><span class="cv-foot-picks"></span></div>`;
