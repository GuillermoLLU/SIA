import { pasosDe, quiereElDock } from './ayudantes.js';
import { MESA_PRIMERO_MS } from './constantes.js';

const arrancando = () => document.body.classList.contains('booting');

const ponerFase = (fase) => {
  document.body.classList.add(fase);
  if (fase === 'ready') document.body.classList.remove('booting');
};

export const adelantar = () => {
  if (!arrancando()) return;
  document.body.classList.add('asking', 'ready');
  document.body.classList.remove('booting');
};

export const revelar = (primero) => {
  if (!arrancando()) return;
  for (const [ms, fase] of pasosDe(primero)) setTimeout(() => ponerFase(fase), ms);
};

export const revelarLaMesa = () => {
  adelantar();
  document.body.classList.add('nav-first');
  setTimeout(() => document.body.classList.remove('nav-first'), MESA_PRIMERO_MS);
};

export const seguirElRaton = () => {
  const alMover = (e) => {
    if (quiereElDock(e.clientY, document.documentElement.clientHeight)) adelantar();
    if (!arrancando()) document.removeEventListener('mousemove', alMover);
  };
  document.addEventListener('mousemove', alMover);
};
