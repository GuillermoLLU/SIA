import assert from 'node:assert/strict';
import { once } from 'node:events';
import { abrirConCopilot } from './ayudantes-e2e.js';
import { CON_CUENTA, ESPERA } from './constantes.js';

const conectar = async (t, direccion) => {
  const socket = new WebSocket(direccion);
  const contado = [];
  socket.addEventListener('message', ({ data }) => contado.push(JSON.parse(data)));
  t.after(() => socket.close());
  await once(socket, 'open');
  return {
    contado,
    cerrado: once(socket, 'close'),
    mandarTal: (texto) => socket.send(texto),
    mandar: (mensaje) => socket.send(JSON.stringify(mensaje)),
    hasta: (condicion) => t.waitFor(() => {
      const hallado = contado.find(condicion);
      assert.ok(hallado);
      return hallado;
    }, ESPERA),
  };
};

const conChat = ({ contado, cerrado, mandarTal, mandar, hasta }) => ({
  contado,
  cerrado,
  mandarTal,
  mandar,
  hasta,
  decir: (texto) => mandar({ type: 'say', text: texto }),
  decirGuion: (guion) => mandar({ type: 'say', text: JSON.stringify(guion) }),
  hastaPieza: async (condicion) => (await hasta(({ type, items }) => type === 'transcript' && items.some(condicion))).items.find(condicion),
});

export const abrirSocket = async (t, cuenta = CON_CUENTA, opciones = {}) => {
  const copilot = await abrirConCopilot(t, cuenta, opciones);
  return {
    ...copilot,
    ...conChat(await conectar(t, copilot.direccionDelSocket)),
    otro: async () => conChat(await conectar(t, copilot.direccionDelSocket)),
    hastaCopilot: (condicion) => t.waitFor(() => {
      const hallado = copilot.recibido().find(condicion);
      assert.ok(hallado);
      return hallado;
    }, ESPERA),
  };
};

export const abrirChat = async (t, cuenta) => {
  const chat = await abrirSocket(t, cuenta);
  chat.mandar({ type: 'start', knowledge: 'auto', projects: [] });
  return chat;
};
