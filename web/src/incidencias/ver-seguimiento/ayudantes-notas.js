import { ETIQUETAS_DEL_METODO, LLAMADAS, TELEFONO_DELANTE } from '../compartido/constantes.js';
import { PLAZO_PARA_EDITAR_MS, SOLO_DE_LECTURA } from './constantes.js';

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

const deRemedy = (w, k) => ({ key: `r${k}`, kind: 'note', src: 'remedy', at: w.at, by: w.who, visibility: null, ...separarEtiqueta(w.text) });

const deSia = (t, k) => (t.type === 'note'
  ? { key: `n${t.id}`, kind: 'note', src: 'sia', at: t.at, by: t.by, byId: t.byId, id: t.id, text: t.text, tag: t.tag, visibility: t.visibility, edited: t.edited }
  : { key: `m${k}`, kind: 'move', type: t.type, at: t.at, by: t.by, from: t.from, to: t.to, text: t.text });

export const entradasDe = (worklog, timeline) => [...(worklog ?? []).map(deRemedy), ...timeline.map(deSia)].sort((a, b) => ms(a.at) - ms(b.at));

export const cuantasNotas = (entradas) => entradas.filter((e) => e.kind === 'note').length;

export const llamadaDe = (e) => {
  if (e.kind !== 'note' || !(e.tag in LLAMADAS)) return null;
  const m = e.text.match(TELEFONO_DELANTE);
  return { atendida: LLAMADAS[e.tag], telefono: m?.[1], dicho: (m ? e.text.slice(m[0].length) : e.text).trim() };
};

export const puedeEditar = (e, yoId, ahora) => e.kind === 'note' && e.src === 'sia' && e.byId === yoId && ahora.getTime() - ms(e.at) <= PLAZO_PARA_EDITAR_MS;
