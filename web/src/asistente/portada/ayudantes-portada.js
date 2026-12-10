import { envia, sePasa } from './ayudantes-reglas.js';
import { DEMASIADO_LARGA, MAX_ALTO_PX, SALIDA_MS, VACIA } from './constantes.js';

const decirProblema = ({ problema }, texto) => {
  problema.textContent = texto;
  problema.hidden = !texto;
};

const ajustarAlto = ({ caja }) => {
  caja.style.height = 'auto';
  caja.style.height = `${Math.min(caja.scrollHeight, MAX_ALTO_PX)}px`;
};

export const alEscribir = (e) => {
  decirProblema(e, '');
  ajustarAlto(e);
};

const mandar = (e, pregunta) => {
  e.caja.disabled = true;
  e.alPreguntar(pregunta);
};

const preguntar = (e) => {
  const pregunta = e.caja.value.trim();
  if (!pregunta) decirProblema(e, VACIA);
  else if (sePasa(pregunta)) e.dialogos.alert(...DEMASIADO_LARGA);
  else mandar(e, pregunta);
};

export const alTeclear = (e, evento) => {
  if (!envia(evento)) return;
  evento.preventDefault();
  preguntar(e);
};

export const apagar = (e, motivo) => {
  e.caja.disabled = true;
  decirProblema(e, motivo);
};

export const volver = (e) => {
  e.caja.disabled = false;
  decirProblema(e, '');
};

export const esperar = ({ casa, aviso }) => {
  casa.classList.add('waiting');
  aviso.hidden = false;
};

export const esconder = ({ casa }) => {
  casa.hidden = true;
};

export const irse = ({ casa }) => {
  casa.classList.add('leaving');
  setTimeout(esconder, SALIDA_MS, { casa });
};
