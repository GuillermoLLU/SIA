import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { accionesDe, escaladaA, gruposDelMenu, jiraResuelto, pendienteDesde } from './ayudantes-reglas.js';
import { GRANDES } from './constantes-grandes.js';
import { CAMPANA, FLECHA, ICONO } from './constantes-iconos.js';
import { BOTON_PRINCIPAL, DE_HABLAR_CON_EL_CENTRO, ESCALADA, JIRA_RESUELTO, NOMBRE, PRINCIPALES } from './constantes.js';

const opcionHtml = (clave) => `<button type="button" ${clave === 'release' ? 'data-release' : `data-act="${clave}"`}>${ICONO[clave]}<b>${NOMBRE[clave]}</b></button>`;

const menuHtml = (claves) => `<div class="iss-more"><button type="button" class="lab-btn" data-more aria-expanded="false" aria-controls="iss-more-menu">Otras acciones${FLECHA}</button><div class="iss-more-menu" id="iss-more-menu" hidden>${gruposDelMenu(claves).map((grupo) => grupo.map(opcionHtml).join('')).join('<hr>')}</div></div>`;

export const cabeceraHtml = (issue, mia) => {
  const acciones = accionesDe(issue, mia);
  return `<div class="iss-actions">${acciones.filter((clave) => PRINCIPALES.includes(clave)).map((clave) => BOTON_PRINCIPAL[clave]).join('')}${menuHtml(acciones.filter((clave) => !PRINCIPALES.includes(clave)))}</div>`;
};

// con el Jira de su escalado resuelto, la marca que lo dice
const jiraResueltoHtml = (issue) => (jiraResuelto(issue) ? `<span class="iss-jira-done" title="${esc(JIRA_RESUELTO(issue.jira.key))}" data-marca="jira-resuelto">${esc(issue.jira.key)} resuelto${issue.jira.at ? ` el ${cuando(issue.jira.at)}` : ''}</span>` : '');

// Ya escalada: a quién y desde cuándo (y si su Jira ya está resuelto); junto a ella, si es de mi mesa, Resolver (cuando el
// tercero ya la ha solucionado)
export const cabeceraEscaladaHtml = (issue, mia) => `<div class="iss-actions">${jiraResueltoHtml(issue)}<span class="iss-escalated" title="${ESCALADA}">${CAMPANA}<b>${esc(escaladaA(issue))}</b><span>desde el ${cuando(pendienteDesde(issue))}</span></span>${mia ? BOTON_PRINCIPAL.resolve : ''}${menuHtml(DE_HABLAR_CON_EL_CENTRO)}</div>`;

// con el Jira resuelto (y mía), diagnosticar y reabrir van juntos en la fila de «Reclamar», con su mismo alto
export const grandesHtml = (issue, ahora, mia) => `<aside class="iss-card iss-pending-acts${jiraResuelto(issue) && mia ? ' jira-done' : ''}" aria-label="Qué hacer con ella">
      ${accionesDe(issue, mia).map((clave) => GRANDES[clave](issue, ahora)).join('')}
    </aside>`;
