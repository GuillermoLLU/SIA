import { DEMASIADO_LARGO, NO_ENVIADO } from './constantes.js';

export const abierta = ({ socket }) => socket.readyState === WebSocket.OPEN;

export const mandar = (e, mensaje) => {
  if (!abierta(e)) return false;
  e.socket.send(JSON.stringify(mensaje));
  return true;
};

const mandarOAvisar = (e, mensaje) => {
  const mandado = mandar(e, mensaje);
  if (!mandado) e.dialogos.alert(...NO_ENVIADO);
  return mandado;
};

export const mostrar = (e, opciones) => {
  e.vista ??= e.montarConversacion({
    ...opciones,
    decir: (text) => mandarOAvisar(e, { type: 'say', text }),
    parar: () => mandarOAvisar(e, { type: 'stop' }),
    elegir: (requestId, answers) => mandarOAvisar(e, { type: 'answer', requestId, answers }),
    decidir: (requestId, allow) => mandarOAvisar(e, { type: 'answer', requestId, allow }),
    alComprobar: () => mandarOAvisar(e, { type: 'auth-check' }),
    alPasarse: () => e.dialogos.alert(...DEMASIADO_LARGO),
  });
  return e.vista;
};

export const soltar = (e) => {
  e.corte.abort();
  e.socket.close();
  e.vista?.quitar();
  e.vista = null;
};
