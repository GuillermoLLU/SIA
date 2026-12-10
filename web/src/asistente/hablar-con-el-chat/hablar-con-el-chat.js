import { atender } from './ayudantes-atender.js';
import { abierta, mandar, mostrar, soltar } from './ayudantes-mandar.js';

export const crearHablar = ({ direccion, dialogos, montarConversacion }) => (al) => {
  const e = { dialogos, montarConversacion, al, socket: new WebSocket(direccion()), corte: new AbortController(), vista: null };
  const hastaSoltar = { signal: e.corte.signal };
  e.socket.addEventListener('open', al.abrir, hastaSoltar);
  e.socket.addEventListener('message', (evento) => atender(e, evento), hastaSoltar);
  e.socket.addEventListener('close', ({ code }) => al.caer(code), hastaSoltar);
  return {
    mandar: (mensaje) => mandar(e, mensaje),
    mostrar: (opciones) => mostrar(e, opciones),
    abierta: () => abierta(e),
    vista: () => e.vista,
    soltar: () => soltar(e),
  };
};
