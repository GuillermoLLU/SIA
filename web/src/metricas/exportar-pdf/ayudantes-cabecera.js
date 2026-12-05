import { esc } from '../../ui/html.js';

const dos = (n) => String(n).padStart(2, '0');

const sello = (d) => `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`;

const enFrase = (nombre) => (/^\p{Lu}\p{Ll}/u.test(nombre) ? nombre[0].toLowerCase() + nombre.slice(1) : nombre);

const listaHumana = (cosas) => (cosas.length < 2 ? cosas.join('') : `${cosas.slice(0, -1).join(', ')} y ${cosas.at(-1)}`);

export const tituloDelInforme = ({ pestanas, frente, sujeto }) => {
  const que = listaHumana(pestanas.map(enFrase));
  if (frente) return `Comparativa ${frente[0]} vs. ${frente[1]}: ${que}`;
  return sujeto ? `${sujeto}: ${que}` : que.charAt(0).toUpperCase() + que.slice(1);
};

const filas = ({ vista, pestanas, periodo, lados, comparando, filtros, datos }) => [
  ['Vista', vista],
  [pestanas.length > 1 ? 'Pestañas' : 'Pestaña', pestanas.length > 1 ? pestanas.map((nombre, i) => `${i + 1}. ${nombre}`).join(', ') : pestanas.join('')],
  ['Periodo', periodo],
  [lados.length > 1 ? 'Comparando' : 'Se mira', lados.join(' frente a ')],
  ...(comparando ? [['Comparando', comparando]] : []),
  ['Filtros', filtros.length ? filtros.join(' · ') : 'Ninguno'],
  ['Datos', datos],
  ['Generado', sello(new Date())],
];

export const cabeceraDelInforme = (titulo, que) => `<header class="mt-rep-head"><h1>${esc(titulo)}</h1><dl>${filas(que).map(([clave, valor]) => `<dt>${esc(clave)}</dt><dd>${esc(valor)}</dd>`).join('')}</dl></header>`;
