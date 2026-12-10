import { esc } from '../../ui/html.js';
import { estaElegido } from './ayudantes-listas.js';
import { quienVaMejor } from './ayudantes-tono.js';
import { MEJOR_Y_PEOR } from './constantes.js';
import { CIFRAS } from './constantes-cifras.js';

const clic = (elegida) => `\n${elegida ? 'Clic para quitar el filtro.' : 'Clic para ver solo estas.'}`;

const marcas = (m, f) => {
  if (!f) return { cls: '', attrs: '', clic: '' };
  const elegida = estaElegido(m, f);
  return { cls: ` mt-clk${elegida ? ' mt-on' : ''}`, attrs: ` data-f${f.includes('|') ? '2' : ''}="${f}" role="button" tabindex="0" aria-pressed="${elegida}"`, clic: clic(elegida) };
};

const valor = (F, clave, formato) => (j) => (F[j][clave] == null ? '—' : formato(F[j][clave]));

const cifraSola = (t, F) => ([clave, nombre, formato, , nota, f]) => {
  const { cls, attrs, clic: ayuda } = marcas(t.m, f);
  return t.ch.kpi(nombre, valor(F, clave, formato)(0), '', cls.trim(), `data-tip="${esc(`${nota}${ayuda}`)}"${attrs}`);
};

const cifraComparada = (t, sd, F) => ([clave, nombre, formato, mejor, nota, f]) => {
  const { cls, attrs, clic: ayuda } = marcas(t.m, f), tonos = quienVaMejor(F[0][clave], F[1][clave], mejor), v = valor(F, clave, formato);
  return `<div class="mt-kpi mt-kpi-co mt-rd-kpi${cls}"${attrs} data-tip="${esc(`${nota}${mejor ? MEJOR_Y_PEOR : ''}${ayuda}`)}"><div class="mt-kpi-l">${nombre}</div>
        ${[0, 1].map((j) => `<div class="mt-kpi-s"><i class="mt-c${sd.ks[j]}"></i><span>${esc(sd.name(sd.ks[j]))}</span><b class="mt-diff ${tonos[j]}">${v(j)}</b></div>`).join('')}</div>`;
};

export const cifrasDeArriba = (t, sd, F) => CIFRAS.map(sd.ks.length > 1 ? cifraComparada(t, sd, F) : cifraSola(t, F));
