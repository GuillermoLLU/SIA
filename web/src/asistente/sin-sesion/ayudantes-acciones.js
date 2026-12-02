import { ENTRE_COMPROBACIONES_MS } from './constantes.js';

const comprobar = (e, boton) => {
  boton.disabled = true;
  setTimeout(() => { boton.disabled = false; }, ENTRE_COMPROBACIONES_MS);
  e.alComprobar();
};

const reenviar = (e, boton, { reenviable }) => {
  boton.disabled = e.alReenviar(reenviable);
};

export const alPulsar = (e, objetivo, fila) => {
  const boton = objetivo.closest('[data-sesion]');
  const acciones = { entrar: () => e.alEntrar(), comprobar: () => comprobar(e, boton), reenviar: () => reenviar(e, boton, fila) };
  if (boton) acciones[boton.dataset.sesion]();
};
