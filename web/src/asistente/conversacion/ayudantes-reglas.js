import { CERCA_DEL_FINAL_PX, MAX_MENSAJE, ORDEN, SIN_ECO_MS } from './constantes.js';

export const sePasa = (texto) => texto.length > MAX_MENSAJE;

export const esOrden = (texto) => ORDEN.test(texto.trim());

export const estaAlFinal = ({ scrollHeight, scrollTop, clientHeight }) => scrollHeight - scrollTop - clientHeight < CERCA_DEL_FINAL_PX;

export const localDe = (texto, turno, ahora) => ({ kind: 'user', id: `local:${turno}`, text: texto, local: true, enviadoEn: ahora });

const tramosDe = (total) => Array.from({ length: total }, (_, desde) => Array.from({ length: total }, (__, i) => ({ desde, cuantos: i + 1 }))).flat();

const tramoDelEco = (enviados, eco) => tramosDe(enviados.length).find(({ desde, cuantos }) => enviados.slice(desde, desde + cuantos).join('\n') === eco);

const quitarElEco = (locales, { text }) => {
  const tramo = tramoDelEco(locales.map((local) => local.text.trim()), text.trim());
  return tramo ? locales.toSpliced(tramo.desde, tramo.cuantos) : locales;
};

export const sinEco = (locales, llegadas, ahora) => llegadas.filter(({ kind }) => kind === 'user').reduce(quitarElEco, locales.filter(({ enviadoEn }) => ahora - enviadoEn < SIN_ECO_MS));

export const esperaRespuesta = ({ tipo, hecha }) => tipo === 'pregunta' && !hecha;

export const soloElAviso = (filas) => filas.length === 1 && filas[0].tipo === 'sin-sesion';
