import { duracion } from '../compartido/ayudantes-formato.js';
import { tituloTrasElGuion } from '../compartido/ayudantes-sabana.js';
import { COLUMNAS_DE_LA_SABANA } from '../compartido/constantes-sabana.js';
import { SITUACIONES } from './constantes.js';

const situacionDe = (m) => (i) => {
  const limite = m.SLA[m.C.pr[i]];
  if (limite < 0) return 'none';
  if (m.C.ip[i] >= 0) return m.C.ip[i] <= limite ? 'ok' : 'late';
  if (!m.OPEN[i]) return 'none';
  return m.SNAP - m.C.rep[i] <= limite ? 'waiting' : 'over';
};

const margenDe = (m) => (i) => (m.C.ip[i] >= 0 ? m.SLA[m.C.pr[i]] - m.C.ip[i] : m.C.rep[i] + m.SLA[m.C.pr[i]] - m.SNAP);

const columna = (etiqueta) => COLUMNAS_DE_LA_SABANA.find(([l]) => l === etiqueta);

const paraElPlazo = (situacion, margen) => (i) => {
  const v = margen(i);
  if (situacion(i) === 'late') return `empezó ${duracion(-v)} tarde`;
  return v >= 0 ? `quedan ${duracion(v)}` : `fuera desde hace ${duracion(-v)}`;
};

export const ponerLaSabana = (t, filas) => {
  const { m } = t, situacion = situacionDe(m), margen = margenDe(m), plazo = paraElPlazo(situacion, margen);
  const list = m.bySide(filas)[0].filter((i) => SITUACIONES[situacion(i)]).sort((a, b) => (situacion(a) === 'late') - (situacion(b) === 'late') || margen(a) - margen(b));
  const cols = [columna('Incidencia'), ['Título', (mm, i) => tituloTrasElGuion(mm.C.su[i])], columna('Prioridad'), columna('Estado'), columna('Responsable'), columna('Centro'), columna('Módulo'),
    ['Plazo', (mm, i) => m.slaLabel(mm.C.pr[i]).split(' · ')[1]], ['Situación', (mm, i) => SITUACIONES[situacion(i)]], ['Para el plazo', (mm, i) => plazo(i), 'num', (mm, i) => margen(i)], columna('Antigüedad')];
  t.ui.slaSheet = { list, cols };
};
