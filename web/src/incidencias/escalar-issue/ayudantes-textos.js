import { CORTA, ETIQUETA, MUY_CORTA, NIVELES } from './constantes.js';

export const corta = (cuando) => `${cuando.slice(8, 10)}/${cuando.slice(5, 7)} ${cuando.slice(11, 16)}`;

export const cuando = (texto) => (texto ? corta(texto) : '—');

const dos = (n) => String(n).padStart(2, '0');

export const localCorta = (iso) => {
  const fecha = new Date(iso);
  return `${dos(fecha.getDate())}/${dos(fecha.getMonth() + 1)} ${dos(fecha.getHours())}:${dos(fecha.getMinutes())}`;
};

export const kbDe = (bytes) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

export const etiquetaDeImagen = (n) => `[imagen${n}]`;

export const sinImagen = (texto, n) => texto.split(etiquetaDeImagen(n)).join('').replaceAll(/ +/g, ' ').replaceAll(/ +\n/g, '\n').replace(/ +$/, '');

const nivelDe = (largo, pleno) => {
  if (largo < pleno * MUY_CORTA) return 'low';
  if (largo < pleno * CORTA) return 'mid';
  return largo < pleno ? 'good' : 'ok';
};

export const calidadDe = (texto, pleno) => {
  const largo = texto.replaceAll(/\[imagen\d+\]/g, '').trim().length;
  const level = nivelDe(largo, pleno);
  return { pct: Math.min(100, Math.round(largo / pleno * 100)), label: largo ? NIVELES[level] : 'Sin escribir', level };
};

export const notaDe = (comprobado, clave) => comprobado.notes.find((nota) => nota.key === clave)?.note?.text;

export const mayorImagen = (texto = '') => Math.max(0, ...[...texto.matchAll(ETIQUETA)].map((etiqueta) => etiqueta[1]));
