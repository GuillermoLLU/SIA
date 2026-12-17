import { esc } from '../../ui/html.js';
import { listaHtml } from './ayudantes-lista.js';
import { BOTON_DE_ANADIR, BOTON_DE_TERMINAR, CANCELAR, NINGUN_ANTECEDENTE, SEGUIR_SIN_ANADIR, SIN_ANTECEDENTES, SIN_SUELTAS } from './constantes.js';

export const cuerposHtml = ({ loose, history, group }) => `<section class="iss-grp-body" data-cuerpo="2"><p class="iss-grp-help">Marca las incidencias sin relación del mismo módulo que tienen el mismo problema para añadirlas al grupo de ${esc(group?.id ?? '')}: serán sus hijas, pasarán a quien tiene la padre y heredarán sus antecedentes.</p>${listaHtml(loose, 'child', SIN_SUELTAS)}</section><section class="iss-grp-body" data-cuerpo="3" hidden><p class="iss-grp-help">Incidencias cerradas del mismo módulo que ya se trataron. Marca las que sirvan de antecedente.</p>${listaHtml(history, 'antecedent', SIN_ANTECEDENTES)}</section>`;

export const pieHtml = (paso, { loose, history }) => [`${CANCELAR}${SEGUIR_SIN_ANADIR}${loose.length ? BOTON_DE_ANADIR : ''}`, `${CANCELAR}${NINGUN_ANTECEDENTE}${history.length ? BOTON_DE_TERMINAR : ''}`][paso - 2];
