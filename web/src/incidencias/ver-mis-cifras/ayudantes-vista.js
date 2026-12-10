import { esc } from '../../ui/html.js';

export const cifraHtml = (marca, nombre, valor, explicacion) => `<div class="iss-kpi" data-marca="${marca}" title="${explicacion}"><span>${nombre}</span><b>${esc(valor)}</b><small>${explicacion}</small></div>`;
