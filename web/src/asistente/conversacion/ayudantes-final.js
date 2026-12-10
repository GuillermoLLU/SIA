import { estaAlFinal } from './ayudantes-reglas.js';

const bajar = ({ cv }) => {
  cv.scrollTop = cv.scrollHeight;
};

export const conElFinal = (e, accion) => {
  const abajo = estaAlFinal(e.cv);
  accion();
  if (abajo) bajar(e);
};

const alCambiarDeAlto = (e) => {
  if (e.pegada) bajar(e);
};

export const seguirElFinal = (e) => {
  e.cv.addEventListener('scroll', () => { e.pegada = estaAlFinal(e.cv); }, { passive: true });
  new ResizeObserver(() => alCambiarDeAlto(e)).observe(e.cv);
};
