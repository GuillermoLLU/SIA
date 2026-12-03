import { LLAMADAS, TELEFONO_DELANTE } from '../compartido/constantes.js';
import { CONTACTO, FALTA_EL_TELEFONO, FALTA_LO_HABLADO, MIN_CIFRAS, SIN_RESPUESTA, TELEFONO_ENTERO } from './constantes.js';

export const esTelefono = (texto) => TELEFONO_ENTERO.test(texto.trim()) && texto.replaceAll(/\D/g, '').length >= MIN_CIFRAS;

const telefonoDe = (entrada) => (entrada.kind === 'note' && entrada.tag in LLAMADAS ? entrada.text.match(TELEFONO_DELANTE)?.[1] : undefined);

export const telefonoPropuesto = (entradas, descripcion) => {
  const ultimo = entradas.map(telefonoDe).findLast(Boolean);
  if (ultimo) return { phone: ultimo, from: 'last' };
  const contacto = (descripcion ?? '').match(CONTACTO);
  return contacto ? { phone: contacto[1], from: 'contact' } : { phone: '', from: null };
};

export const faltaParaLlamar = ({ phone, comment }, atendida) => {
  if (!esTelefono(phone)) return FALTA_EL_TELEFONO;
  return atendida && !/\S/.test(comment) ? FALTA_LO_HABLADO : undefined;
};

export const notaDeLlamada = ({ phone, comment }, atendida) => ({
  body: [phone.trim(), comment.trim() || (!atendida && SIN_RESPUESTA)].filter(Boolean).join(' '),
  tag: atendida ? 'CALLOK' : 'CALLKO',
  visibility: 'internal',
});

export const avisoDeLlamada = (atendida) => `${atendida ? 'Llamada registrada' : 'Intento de llamada registrado'} en Seguimiento. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos.`;
