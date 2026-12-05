export const chatFalso = (estado = {}) => {
  const mandado = [];
  const cambios = [];
  const pedidos = [];
  const respuestas = [];
  return {
    mandado,
    cambios,
    pedidos,
    respuestas,
    sessionId: 'S1',
    piezas: [],
    preguntas: new Map(),
    aMedias: new Map(),
    preguntadas: new Map(),
    calladas: new Set(),
    modelos: [],
    modelo: null,
    esfuerzo: null,
    via: null,
    ocupado: false,
    enTurno: false,
    fallido: false,
    texto: '',
    tanda: null,
    pensadoEn: 0,
    dicho: null,
    pendiente: null,
    plazo: null,
    tarjeta: null,
    mandar: (mensaje) => mandado.push(mensaje),
    alCambiar: (cambio) => cambios.push(cambio),
    pedir: async (metodo, datos) => {
      pedidos.push([metodo, datos]);
    },
    responder: (id, resultado) => respuestas.push([id, resultado]),
    negar: (id, motivo) => respuestas.push([id, motivo]),
    ...estado,
  };
};

export const eventoDeCopilot = (type, data, resto = {}) => ({ method: 'session.event', params: { sessionId: 'S1', event: { id: 'e1', timestamp: '2026-11-12T12:00:00.000Z', type, data, ...resto } } });
