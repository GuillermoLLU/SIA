import { esc } from '../../ui/html.js';
import { diaEn24Horas } from './ayudantes-dia.js';
import { porHora } from './ayudantes-turnos.js';

export const curvasDeLosLados = (t, T, cos) => cos.map((k) => `${t.m.CMP() ? `<p class="mt-small"><span class="mt-sw mt-c${k}"></span><b>${esc(t.name(k))}</b></p>` : ''}${diaEn24Horas(t, [
  { label: 'Entran', cls: 'mt-l-in', v: porHora(t.m, T[k], (i) => t.m.C.rep[i]) },
  { label: 'Se empiezan', cls: `mt-l-st${k}`, v: porHora(t.m, T[k], t.startAt) },
  { label: 'Se resuelven', cls: `mt-l-rs${k}`, v: porHora(t.m, T[k], t.resAt) }])}`).join('');

export const curvasDeLaComparacion = (t, sisu, sga, nombres) => diaEn24Horas(t, [[sisu, 0], [sga, 1]].flatMap(([l, k]) => [
  { label: `${nombres[k]} · entran`, cls: `mt-l-in${k}`, v: porHora(t.m, l, (i) => t.m.C.rep[i]) },
  { label: `${nombres[k]} · se empiezan`, cls: `mt-l-st${k}`, v: porHora(t.m, l, t.startAt) },
  { label: `${nombres[k]} · se resuelven`, cls: `mt-l-rs${k}`, v: porHora(t.m, l, t.resAt) }]));
