import { esc } from '../../ui/html.js';
import { conRaya, decimal, duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { rangoEnPalabras } from '../compartido/ayudantes-periodo.js';
import { cifrasDe } from './ayudantes-cifras.js';
import { NOTA_DEL_IQA } from './constantes.js';

const delRango = (t, r) => (r ? t.m.bySide(t.m.today())[t.m.CO()[0]].filter((i) => t.m.C.rep[i] >= r[0] && t.m.C.rep[i] < r[1]) : []);

const duracionDe = (r) => (r ? r[1] - r[0] : 0);

const escalas = (a, b) => {
  const La = duracionDe(a.range), Lb = duracionDe(b.range);
  return [La > Lb && Lb ? Lb / La : 1, Lb > La && La ? La / Lb : 1];
};

const conFecha = (t, p) => {
  if (p.range && p.label === rangoEnPalabras(t.m, p.range)) return esc(p.label);
  return `${esc(p.label)}: ${p.range ? esc(rangoEnPalabras(t.m, p.range)) : 'sin datos'}`;
};

const deLaCifra = (formato) => (s) => conRaya(formato)(s.v);

export const frenteAOtroPeriodo = (t, a, b) => {
  const F = [cifrasDe(t, delRango(t, a.range)), cifrasDe(t, delRango(t, b.range))], escala = escalas(a, b);
  const media = escala[0] !== 1 ? [a.label, b.label] : escala[1] !== 1 ? [b.label, a.label] : null;
  const de = (k) => F.map((f) => f[k]), conNombres = (x) => ({ val: (s) => s.v, pair: true, names: [a.label, b.label], ...x });
  const sub = `${conFecha(t, a)}; ${conFecha(t, b)}. Lo recibido en cada uno.${media ? ` Las incidencias de ${esc(media[0])}, en su media para la duración de ${esc(media[1])}.` : ''}`;
  const { kpiCo } = t.ch;
  return t.ch.card(`<span data-marca="frente-a-otro-periodo">${esc(a.label)} frente a ${esc(b.label)}</span>`, t.ch.kpis(
    kpiCo(media ? 'Incidencias (media)' : 'Incidencias', F.map((f, j) => ({ n: f.inc.n, v: f.inc.n * escala[j] })), (s) => (media ? decimal(s.v) : numero(s.v)), conNombres({ note: 'Las que entraron en el periodo.' })),
    kpiCo('% de resueltas', de('inc'), deLaCifra(enPorcentaje), conNombres({ better: 'high', note: 'De las que entraron, las ya resueltas.' })),
    kpiCo('MTTR', de('mttr'), deLaCifra(duracion), conNombres({ better: 'low' })),
    kpiCo('% dentro de SLA', de('sla'), deLaCifra(enPorcentaje), conNombres({ better: 'high' })),
    kpiCo('Calidad (%IQA)', de('iqa'), () => '—', conNombres({ better: 'high', note: NOTA_DEL_IQA })),
    kpiCo('Uso de la IA', de('ia'), deLaCifra((v) => enPorcentaje(v, 1)), conNombres({ better: 'high' }))), { span: 's12', sub });
};
