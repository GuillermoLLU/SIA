import { esc } from '../../ui/html.js';
import { listaHtml } from './ayudantes-lista.js';
import { BOTON_DE_ANADIR, CANCELAR, PIE_DE_ANTECEDENTES, SEGUIR_SIN_ANADIR, SIN_ANTECEDENTES, SIN_SUELTAS } from './constantes.js';

export const cuerposHtml = ({ loose, history, group }) => `<section class="iss-grp-body" data-cuerpo="2"><p class="iss-grp-help">Marca las incidencias sin relación del mismo módulo que tienen el mismo problema para añadirlas al grupo de ${esc(group?.id ?? '')}: serán sus hijas, pasarán a quien tiene la padre y heredarán sus antecedentes.</p>${listaHtml(loose, 'child', SIN_SUELTAS)}</section><section class="iss-grp-body" data-cuerpo="3" hidden><p class="iss-grp-help">Grupos cerrados del mismo centro y módulo que ya se trataron. Marca los que sirvan de antecedente.</p>${listaHtml(history, 'antecedent', SIN_ANTECEDENTES)}</section>`;

export const pieHtml = (paso, { loose }) => [`${CANCELAR}${SEGUIR_SIN_ANADIR}${loose.length ? BOTON_DE_ANADIR : ''}`, PIE_DE_ANTECEDENTES][paso - 2];
