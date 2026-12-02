export const conexionFalsa = (readyState = WebSocket.OPEN) => {
  const mandado = [];
  const avisos = [];
  const montadas = [];
  const pasos = [];
  const e = {
    socket: { readyState, send: (texto) => mandado.push(texto), close: () => pasos.push('cerrar') },
    corte: { abort: () => pasos.push('cortar') },
    dialogos: { alert: (...aviso) => avisos.push(aviso) },
    montarConversacion: (opciones) => {
      montadas.push(opciones);
      return { quitar: () => pasos.push('quitar') };
    },
    vista: null,
  };
  return { e, mandado, avisos, montadas, pasos };
};

export const vistaFalsa = () => {
  const llegado = [];
  const apuntar = (metodo) => (...datos) => llegado.push([metodo, ...datos]);
  return { llegado, vista: Object.fromEntries(['recibir', 'escribir', 'pensar', 'preguntar', 'dejarDePreguntar', 'acabarTurno', 'ponerModelo'].map((metodo) => [metodo, apuntar(metodo)])) };
};

export const chatFalso = () => {
  const llegado = [];
  const apuntar = (metodo) => (...datos) => llegado.push([metodo, ...datos]);
  return { llegado, al: Object.fromEntries(['saludar', 'arrancar', 'empezar', 'terminar', 'faltar', 'fallar', 'comprobar'].map((metodo) => [metodo, apuntar(metodo)])), dialogos: { alert: apuntar('avisar') } };
};
