import { CONFIRMADO, SIN_CONFIRMAR } from './constantes.js';
import { borrar } from './ayudantes-borrado.js';

const reflejarElInterruptor = ({ interruptor, eliminar, pista }) => {
  eliminar.disabled = !interruptor.checked;
  pista.textContent = interruptor.checked ? CONFIRMADO : SIN_CONFIRMAR;
};

export const prepararElBorrado = (fondo, cerrar, dependencias) => {
  const piezas = { interruptor: fondo.querySelector('[data-switch]'), eliminar: fondo.querySelector('[data-go]'), pista: fondo.querySelector('[data-switch-hint]') };
  piezas.interruptor.addEventListener('change', () => reflejarElInterruptor(piezas));
  piezas.eliminar.addEventListener('click', () => {
    cerrar();
    borrar(dependencias);
  }, { once: true });
};
