import { botonesDe, esEscape, envia, mensajeDe, seguidos } from './ayudantes-reglas.js';
import { fichaHtml } from './ayudantes-vista.js';
import { MAX_ALTO_PX, TERMINADO } from './constantes.js';

const ajustarAlto = ({ caja }) => {
  if (caja.value && !caja.offsetWidth) return;
  caja.style.height = '';
  if (caja.value) caja.style.height = `${Math.min(caja.scrollHeight, MAX_ALTO_PX)}px`;
};

const ponerBotones = (e) => {
  const { enviarApagado, enviarOculto, detenerOculto } = botonesDe({ mensaje: mensajeDe(e.caja.value, e.adjuntos), apagada: e.apagada, ocupada: e.ocupada });
  e.enviar.disabled = enviarApagado;
  e.enviar.hidden = enviarOculto;
  e.detener.hidden = detenerOculto;
};

export const ajustar = (e) => {
  ponerBotones(e);
  ajustarAlto(e);
};

const quitarElProblema = ({ problema }) => {
  problema.hidden = true;
};

export const alEscribir = (e) => {
  quitarElProblema(e);
  ajustar(e);
};

const ponerFichas = ({ fichas, adjuntos }) => {
  fichas.hidden = !adjuntos.length;
  fichas.innerHTML = adjuntos.map(fichaHtml).join('');
};

const pintar = (e) => {
  ponerFichas(e);
  alEscribir(e);
};

export const poner = (e, { texto, adjuntos }) => {
  e.caja.value = texto;
  e.adjuntos = adjuntos;
  pintar(e);
};

export const adjuntar = (e, adjunto) => {
  e.adjuntos = [...e.adjuntos, adjunto];
  pintar(e);
  e.caja.focus();
};

const decirQueFalta = ({ problema }) => {
  problema.hidden = false;
};

const mandar = (e) => {
  const mensaje = mensajeDe(e.caja.value, e.adjuntos);
  if (!mensaje) decirQueFalta(e);
  else if (e.alEnviar(mensaje)) poner(e, { texto: '', adjuntos: [] });
};

export const alMandar = (e, evento) => {
  evento.preventDefault();
  mandar(e);
};

const alEscapar = (e) => {
  const ahora = Date.now();
  if (seguidos(e.escapeEn, ahora)) poner(e, { texto: '', adjuntos: [] });
  e.escapeEn = ahora;
};

export const alTeclear = (e, evento) => {
  if (envia(evento)) alMandar(e, evento);
  else if (esEscape(evento)) alEscapar(e);
};

export const alQuitar = (e, evento) => {
  const boton = evento.target.closest('[data-quita]');
  if (!boton) return;
  e.adjuntos = e.adjuntos.toSpliced(Number(boton.dataset.quita), 1);
  pintar(e);
  e.caja.focus();
};

const permitirDetener = ({ detener }, si) => {
  detener.disabled = !si;
};

export const alParar = (e) => {
  permitirDetener(e, false);
  e.alDetener();
};

const ponerOcupada = (e, ocupada) => {
  e.ocupada = ocupada;
  ponerBotones(e);
};

export const ocupar = (e, ocupada) => {
  permitirDetener(e, true);
  ponerOcupada(e, ocupada);
};

export const apagar = (e) => {
  e.apagada = true;
  e.caja.disabled = true;
  e.caja.placeholder = TERMINADO;
  e.clip.disabled = true;
  e.forma.classList.add('off');
  ponerBotones(e);
};
