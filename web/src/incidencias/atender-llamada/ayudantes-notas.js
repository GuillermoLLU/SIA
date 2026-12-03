import { ETIQUETAS_DEL_METODO, LLAMADAS, TELEFONO_DELANTE } from '../compartido/constantes.js';
import { RECIENTES, SOLO_DE_LECTURA } from './constantes.js';

const codigo = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();

export const etiquetaDe = (tag) => {
  const c = codigo(tag);
  return ETIQUETAS_DEL_METODO.find((etiqueta) => etiqueta.code === c)?.label || SOLO_DE_LECTURA[c] || tag.trim();
};

const separarEtiqueta = (texto) => {
  const m = texto.match(/^\s*\[([^\]\n]{2,40})\]\s*/);
  return m ? { tag: codigo(m[1]), text: texto.slice(m[0].length) } : { tag: null, text: texto.trim() };
};

export const primeraFrase = (texto) => {
  const t = texto.trim();
  const linea = t.split('\n')[0];
  const cabeza = (linea.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? linea).trim();
  return t.length > cabeza.length ? `${cabeza.replace(/[\s.!?:;,]+$/, '')}…` : cabeza;
};

export const tieneMas = (texto) => primeraFrase(texto) !== texto.trim();

const ms = (at) => new Date(at.replace(' ', 'T')).getTime() || 0;

const deRemedy = (w, k) => ({ key: `r${k}`, at: w.at, by: w.who, visibility: null, ...separarEtiqueta(w.text) });

const deSia = (t) => ({ key: `n${t.id}`, at: t.at, by: t.by, text: t.text, tag: t.tag, visibility: t.visibility, edited: t.edited });

export const notasDe = (worklog, timeline) => [...(worklog ?? []).map(deRemedy), ...timeline.filter((t) => t.type === 'note').map(deSia)].sort((a, b) => ms(a.at) - ms(b.at));

export const recientesDe = (issue, timeline) => {
  const notas = notasDe(issue.worklog, timeline);
  return { recientes: notas.slice(-RECIENTES), total: notas.length };
};

export const llamadaDe = (nota) => {
  if (!(nota.tag in LLAMADAS)) return null;
  const m = nota.text.match(TELEFONO_DELANTE);
  return { atendida: LLAMADAS[nota.tag], telefono: m?.[1], dicho: (m ? nota.text.slice(m[0].length) : nota.text).trim() };
};
