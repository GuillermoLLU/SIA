import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { accionesDe, escaladaA, gruposDelMenu, pendienteDesde } from './ayudantes-reglas.js';
import { GRANDES } from './constantes-grandes.js';
import { CAMPANA, FLECHA, ICONO } from './constantes-iconos.js';
import { BOTON_PRINCIPAL, DE_HABLAR_CON_EL_CENTRO, ESCALADA, NOMBRE, PRINCIPALES } from './constantes.js';

const opcionHtml = (clave) => `<button type="button" ${clave === 'release' ? 'data-release' : `data-act="${clave}"`}>${ICONO[clave]}<b>${NOMBRE[clave]}</b></button>`;

const menuHtml = (claves) => `<div class="iss-more"><button type="button" class="lab-btn" data-more aria-expanded="false" aria-controls="iss-more-menu">Otras acciones${FLECHA}</button><div class="iss-more-menu" id="iss-more-menu" hidden>${gruposDelMenu(claves).map((grupo) => grupo.map(opcionHtml).join('')).join('<hr>')}</div></div>`;

export const cabeceraHtml = (issue, mia) => {
  const acciones = accionesDe(issue, mia);
  return `<div class="iss-actions">${acciones.filter((clave) => PRINCIPALES.includes(clave)).map((clave) => BOTON_PRINCIPAL[clave]).join('')}${menuHtml(acciones.filter((clave) => !PRINCIPALES.includes(clave)))}</div>`;
};

// Ya escalada: a quién y desde cuándo; junto a ella, si es de mi mesa, Resolver (cuando el tercero ya la ha solucionado)
export const cabeceraEscaladaHtml = (issue, mia) => `<div class="iss-actions"><span class="iss-escalated" title="${ESCALADA}">${CAMPANA}<b>${esc(escaladaA(issue))}</b><span>desde el ${cuando(pendienteDesde(issue))}</span></span>${mia ? BOTON_PRINCIPAL.resolve : ''}${menuHtml(DE_HABLAR_CON_EL_CENTRO)}</div>`;

export const grandesHtml = (issue, ahora, mia) => `<aside class="iss-card iss-pending-acts" aria-label="Qué hacer con ella">
      ${accionesDe(issue, mia).map((clave) => GRANDES[clave](issue, ahora)).join('')}
    </aside>`;
