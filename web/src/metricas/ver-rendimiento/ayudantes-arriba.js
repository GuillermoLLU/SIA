import { esc } from '../../ui/html.js';
import { selectorDeSistemas } from '../compartido/ayudantes-sistemas.js';
import { HORARIO_DE_SISU, NOTA_DEL_HORARIO } from './constantes.js';

export const arriba = (t) => `<div class="mt-s12 mt-rd-top">${selectorDeSistemas(t.m, t.ui)}<span class="mt-rd-hours" data-tip="${esc(NOTA_DEL_HORARIO)}">${HORARIO_DE_SISU}</span></div>`;
