import { esc } from '../../ui/html.js';
import { numero } from '../compartido/ayudantes-formato.js';
import { idDeLaIncidencia } from '../compartido/ayudantes-sabana.js';
import { REMEDY } from './constantes.js';

const cambios = (m, malas) => {
  const grupos = new Map(), alguno = m.anySel('mb'), nombre = (k) => m.DIMS.mb.label(k);
  for (const i of malas) { const k = m.DIMS.mb.get(i); grupos.set(k, (grupos.get(k) || 0) + 1); }
  return [...grupos].sort((a, b) => b[1] - a[1] || nombre(a[0]).localeCompare(nombre(b[0])))
    .map(([k, n]) => `<tr class="mt-clk ${m.isSel('mb', k) ? 'mt-sel' : alguno ? 'mt-off' : ''}" data-only="mb:${k}" data-tip="${esc(`${nombre(k)}\n${numero(n)} incidencias. Clic: filtrar toda la página por este. Ctrl+clic: sumarlo o quitarlo.`)}"><td>${esc(nombre(k))}</td><td class="mt-num">${numero(n)}</td></tr>`).join('');
};

const incidencias = (m, malas) => malas.map((i) => `<tr><td><a href="${REMEDY}${idDeLaIncidencia(m.C.id[i])}%22" target="_blank" rel="noopener">${idDeLaIncidencia(m.C.id[i])}</a></td><td class="mt-subj" data-tip="${esc(m.C.su[i])}">${esc(m.C.su[i])}</td></tr>`).join('');

export const malosEscalados = (m, todas, malas, modo) => {
  if (!todas.length) return `<p class="mt-mut mt-small">Ningún mal escalado${modo.activo} con estos filtros.</p>`;
  return `<div class="mt-bad"><div class="mt-bad-list"><table><thead><tr><th>Equipo original → final o dónde se descartó</th><th class="mt-num">Incidencias</th></tr></thead><tbody>${cambios(m, todas)}</tbody></table></div>
        <div class="mt-bad-list"><table><thead><tr><th>Incidencia</th><th>Resumen</th></tr></thead><tbody>${incidencias(m, malas)}</tbody></table></div></div>`;
};
