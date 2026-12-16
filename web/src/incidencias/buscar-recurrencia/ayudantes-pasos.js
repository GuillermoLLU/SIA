import { estadoDelPaso } from './ayudantes-reglas.js';

const pasoHtml = (paso, estado) => `<li data-estado="${estado}"${estado === 'actual' ? ' aria-current="step"' : ''}${estado === 'abierto' ? ` data-ir-a-paso="${paso.n}"` : ''}><i>${paso.n}</i><span>${paso.title}</span></li>`;

export const pasosHtml = (pasos, actual, visto, guardado) => `<ol class="iss-rec-steps" data-marca="pasos-de-la-recurrencia">${pasos.map((paso) => pasoHtml(paso, estadoDelPaso(paso.n, actual, visto, guardado))).join('')}</ol>`;
