import { abrir, alPulsar, cerrarElChat } from './ayudantes-apertura.js';

export const crearApertura = (raiz, { api, pantalla, seguimiento, piezas, alArrancarElChat, abrirChat, laMesa, alAbrir, avisarDelFallo }) => {
  const parada = new AbortController();
  const a = { raiz, api, pantalla, seguimiento, piezas, alArrancarElChat, abrirChat, laMesa, alAbrir, avisarDelFallo, chat: null, abriendo: null, issue: null };
  raiz.addEventListener('click', (e) => alPulsar(a, e), { signal: parada.signal });
  return {
    abrir: (id) => abrir(a, id),
    abierta: () => a.issue,
    cerrarElChat: () => cerrarElChat(a),
    soltar: () => parada.abort(),
  };
};
