import { ETIQUETAS_DE_SIA, ETIQUETAS_DEL_METODO, LLAMADAS, TELEFONO_DELANTE } from '../compartido/constantes.js';
import { RECIENTES, SALUDO, SOLO_DE_LECTURA } from './constantes.js';

const codigo = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();

export const etiquetaDe = (tag) => {
  const c = codigo(tag);
  return ETIQUETAS_DEL_METODO.find((etiqueta) => etiqueta.code === c)?.label || ETIQUETAS_DE_SIA[c] || SOLO_DE_LECTURA[c] || tag.trim();
};

const separarEtiqueta = (texto) => {
  const m = texto.match(/^\s*\[([^\]\n]{2,40})\]\s*/);
  return m ? { tag: codigo(m[1]), text: texto.slice(m[0].length) } : { tag: null, text: texto.trim() };
};

// una carta al centro («Hola,» en su línea) se resume por lo que dice, no por el saludo
export const primeraFrase = (texto) => {
  const lineas = texto.split('\n').map((l) => l.trim()).filter(Boolean);
  const linea = lineas.length > 1 && SALUDO.test(lineas[0]) ? lineas[1] : lineas[0] ?? '';
  const cabeza = (linea.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? linea).trim();
  const sigue = texto.slice(texto.indexOf(cabeza) + cabeza.length).trim().length > 0;
  return sigue ? `${cabeza.replace(/[\s.!?:;,]+$/, '')}…` : cabeza;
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
