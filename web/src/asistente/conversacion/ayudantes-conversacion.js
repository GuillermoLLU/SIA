import { conElFinal } from './ayudantes-final.js';
import { esOrden, esperaRespuesta, localDe, sePasa, sinEco, soloElAviso } from './ayudantes-reglas.js';

const colocar = ({ cv }, filas) => {
  cv.classList.toggle('empty', !filas.length);
  cv.classList.toggle('solo', soloElAviso(filas));
};

const pintar = (e) => {
  const filas = e.hilo.pintar([...e.piezas, ...e.locales], e.pedidos);
  colocar(e, filas);
  e.directo.preguntar(filas.some(esperaRespuesta));
  e.busqueda.repasar();
};

const repasar = (e) => conElFinal(e, () => pintar(e));

export const recibir = (e, { reset = false, items }) => {
  e.piezas = reset ? items : [...e.piezas, ...items];
  e.locales = sinEco(e.locales, items, Date.now());
  e.directo.recibir(items);
  repasar(e);
};

export const anticipar = (e, texto) => {
  e.turno += 1;
  e.locales = [...e.locales, localDe(texto, e.turno, Date.now())];
  e.directo.trabajar();
  repasar(e);
};

const mandar = (e, texto) => {
  const mandado = e.decir(texto);
  if (mandado && !esOrden(texto)) anticipar(e, texto);
  return mandado;
};

export const decir = (e, texto) => {
  if (!sePasa(texto)) return mandar(e, texto);
  e.alPasarse();
  return false;
};

export const escribir = (e, texto) => conElFinal(e, () => {
  e.directo.escribir(texto);
  e.busqueda.repasar();
});

export const preguntar = (e, { requestId, toolUseId }) => {
  e.pedidos.set(toolUseId, requestId);
  repasar(e);
};

export const dejarDePreguntar = (e, pedido) => {
  for (const [id, requestId] of e.pedidos) if (requestId === pedido) e.pedidos.delete(id);
  repasar(e);
};

export const acabarTurno = (e) => conElFinal(e, () => {
  e.directo.acabar();
  e.busqueda.repasar();
});

export const terminar = (e) => {
  e.directo.soltar();
  e.caja.apagar();
};

export const quitar = (e) => {
  e.busqueda.quitar();
  e.modelo.quitar();
  e.raiz.remove();
};
