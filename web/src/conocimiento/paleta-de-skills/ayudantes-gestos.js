import { aplicar, buscarla, cerrar, decirProblema } from './ayudantes-aplicar.js';
import { mover, pintar } from './ayudantes-lista.js';

const abrir = (e) => {
  e.indice = 0;
  e.busqueda.value = '';
  e.descripcion.value = '';
  decirProblema(e, '');
  pintar(e);
  e.paleta.hidden = false;
  e.busqueda.focus();
};

export const alternar = (e) => (e.paleta.hidden ? abrir(e) : cerrar(e));

const atender = (evento, acciones) => {
  const accion = acciones[evento.key];
  if (!accion) return;
  evento.preventDefault();
  accion();
};

const aplicarElegida = (e) => {
  if (e.casan.length) aplicar(e, e.casan[e.indice]);
};

export const alPulsar = (e, evento) => {
  if (evento.target === e.paleta) cerrar(e);
};

export const alEscribir = (e) => {
  e.indice = 0;
  pintar(e);
};

export const alElegir = (e, evento) => atender(evento, {
  ArrowDown: () => mover(e, 1),
  ArrowUp: () => mover(e, -1),
  Enter: () => aplicarElegida(e),
  Escape: () => cerrar(e),
});

export const alDescribir = (e, evento) => atender(evento, { Enter: () => buscarla(e), Escape: () => cerrar(e) });

export const alAtajo = (e, evento) => {
  if (!(evento.metaKey || evento.ctrlKey) || evento.key.toLowerCase() !== 'k') return;
  evento.preventDefault();
  evento.stopPropagation();
  alternar(e);
};
