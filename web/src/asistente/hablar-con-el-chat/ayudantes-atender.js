import { esc } from '../../ui/html.js';
import { leer } from './ayudantes-reglas.js';

const enLaConversacion = (vista) => ({
  transcript: vista.recibir,
  typing: ({ text }) => vista.escribir(text),
  thinking: vista.pensar,
  ask: vista.preguntar,
  'ask-off': ({ requestId }) => vista.dejarDePreguntar(requestId),
  turn: vista.acabarTurno,
  meta: vista.ponerModelo,
});

const enElChat = ({ al, dialogos }) => ({
  hello: al.saludar,
  starting: al.arrancar,
  started: al.empezar,
  exit: al.terminar,
  gone: al.faltar,
  error: al.fallar,
  'auth-check': al.comprobar,
  notice: ({ title, message }) => dialogos.alert(title, esc(message)),
});

export const atender = (e, { data }) => {
  const mensaje = leer(data);
  const quien = { ...enElChat(e), ...(e.vista && enLaConversacion(e.vista)) };
  quien[mensaje.type]?.(mensaje);
};
