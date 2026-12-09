import { filaDelEquipoHtml, filaMiaHtml } from './ayudantes-fila.js';
import { cuandoFrenteA } from '../compartido/ayudantes-fechas.js';
import { lasMias, resueltasPrimero } from './ayudantes-reglas.js';
import { DE_QUIEN, MAXIMO_DE_MIAS, NADA_DEL_EQUIPO, NADA_MIO, PISTA, TITULO } from './constantes.js';

const pestanasHtml = (elegida) => `<div class="iss-follow" role="tablist" aria-label="De quién">${DE_QUIEN.map(([clave, nombre]) =>
  `<button type="button" role="tab" data-follow="${clave}" aria-selected="${elegida === clave}">${nombre}</button>`).join('')}</div>`;

const listaHtml = (filas, nada) => `<div class="iss-items">${filas.join('') || `<p class="iss-empty">${nada}</p>`}</div>`;

const pieHtml = (mirado, ahora) => `<p class="iss-foot">Jira de prueba · ${mirado ? `mirado ${cuandoFrenteA(mirado, ahora)}` : 'aún sin mirar'} · se mira cada 30 min y al refrescar</p>`;

const tarjetaHtml = ({ elegida, cuantas, refrescar, cuerpo, pie }) => `<section class="iss-card iss-col" data-list="waiting">
            <div class="iss-card-h"><h3 title="${PISTA}">${TITULO}</h3>${pestanasHtml(elegida)}<span>${cuantas}</span>${refrescar}</div>
            ${cuerpo}
            ${pie}
          </section>`;

export const tarjetaDeLasMiasHtml = ({ mias, escalados, ahora }, refrescar) => {
  const filas = lasMias(mias, escalados.items);
  return tarjetaHtml({ elegida: 'mine', cuantas: filas.length, refrescar, cuerpo: listaHtml(filas.slice(0, MAXIMO_DE_MIAS).map((i) => filaMiaHtml(i, ahora)), NADA_MIO), pie: '' });
};

export const tarjetaDelEquipoHtml = ({ escalados, ahora }, refrescar) => {
  const filas = resueltasPrimero(escalados.items);
  return tarjetaHtml({ elegida: 'team', cuantas: filas.length, refrescar, cuerpo: listaHtml(filas.map((e) => filaDelEquipoHtml(e, ahora)), NADA_DEL_EQUIPO), pie: pieHtml(escalados.checkedAt, ahora) });
};
