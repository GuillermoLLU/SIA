import { LEYENDO, SALIDA_MS } from './constantes.js';

const mostrarConversacion = (i) => {
  i.hueco.hidden = false;
  i.casa.dispatchEvent(new CustomEvent('chat-open'));
  i.conexion.mostrar({ casa: i.hueco, saludo: '', alEntrar: i.alEntrar, alAdjuntar: i.adjuntos.elegir });
};

const esconderSiSeVa = ({ inicio }) => {
  inicio.hidden = inicio.classList.contains('leaving');
};

export const entrar = (i) => {
  i.lanzando = false;
  i.inicio.classList.add('leaving');
  setTimeout(esconderSiSeVa, SALIDA_MS, i);
  mostrarConversacion(i);
};

export const retomar = (i, { id, starting }) => {
  i.inicio.hidden = true;
  mostrarConversacion(i);
  if (starting) i.conexion.vista().contarEstado(LEYENDO);
  i.conexion.mandar({ type: 'attach', sessionId: id });
};

export const destinoDe = ({ conexion }) => (conexion.vista() ? { adjuntar: (adjunto) => conexion.vista()?.adjuntar(adjunto) } : null);
