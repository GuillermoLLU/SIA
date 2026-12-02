import { botonesDe, esEscape, envia, mensajeDe, seguidos } from './ayudantes-reglas.js';
import { fichaHtml } from './ayudantes-vista.js';
import { MAX_ALTO_PX, TERMINADO } from './constantes.js';

const ajustarAlto = ({ caja }) => {
  if (caja.value && !caja.offsetWidth) return;
  caja.style.height = '';
  if (caja.value) caja.style.height = `${Math.min(caja.scrollHeight, MAX_ALTO_PX)}px`;
};

export const ajustar = (e) => {
  const { enviarApagado, enviarOculto, detenerOculto } = botonesDe({ mensaje: mensajeDe(e.caja.value, e.adjuntos), apagada: e.apagada, ocupada: e.ocupada });
  e.enviar.disabled = enviarApagado;
  e.enviar.hidden = enviarOculto;
  e.detener.hidden = detenerOculto;
  ajustarAlto(e);
};

const pintar = (e) => {
  e.problema.hidden = true;
  e.fichas.hidden = !e.adjuntos.length;
  e.fichas.innerHTML = e.adjuntos.map(fichaHtml).join('');
  ajustar(e);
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

const mandar = (e) => {
  const mensaje = mensajeDe(e.caja.value, e.adjuntos);
  e.problema.hidden = Boolean(mensaje);
  if (mensaje && e.alEnviar(mensaje)) poner(e, { texto: '', adjuntos: [] });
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

export const alEscribir = (e) => {
  e.problema.hidden = true;
  ajustar(e);
};

export const alParar = (e) => {
  e.detener.disabled = true;
  e.alDetener();
};

export const ocupar = (e, ocupada) => {
  e.ocupada = ocupada;
  e.detener.disabled = false;
  ajustar(e);
};

export const apagar = (e) => {
  e.apagada = true;
  e.caja.disabled = true;
  e.caja.placeholder = TERMINADO;
  e.clip.disabled = true;
  e.forma.classList.add('off');
  ajustar(e);
};
