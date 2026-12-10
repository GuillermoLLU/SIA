import { listaDe, tocaRepasar } from './ayudantes-reglas.js';
import { ECHADO, REINTENTO_MS } from './constantes.js';

const alLlegar = (s, { data }) => {
  const lista = listaDe(data);
  if (lista) s.alSaber(lista);
};

const unRato = () => new Promise((listo) => {
  setTimeout(listo, REINTENTO_MS);
});

const esperar = (s, { code }) => (code === ECHADO ? s.alBloquear() : unRato());

const alCaer = async (s, evento) => {
  await esperar(s, evento);
  if (evento.target === s.socket) conectar(s);
};

export const conectar = (s) => {
  s.socket?.close();
  s.socket = new WebSocket(s.direccion());
  s.socket.addEventListener('message', (evento) => alLlegar(s, evento));
  s.socket.addEventListener('close', (evento) => alCaer(s, evento));
};

export const repasar = (s) => {
  const ahora = Date.now();
  if (document.hidden || !tocaRepasar(s.repasadoEn, ahora)) return;
  s.repasadoEn = ahora;
  conectar(s);
};

export const matar = ({ socket }, sessionId) => {
  if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: 'kill', sessionId }));
};
