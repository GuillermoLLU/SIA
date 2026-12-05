import { modeloDelCalendario } from './ayudantes-calendario.js';
import { montarElPanel } from './ayudantes-eventos.js';

const cargar = (cerrar, periodo, alElegir) => {
  cerrar();
  alElegir(periodo());
};

export const prepararLaCarga = (fondo, cerrar, { alElegir }) => {
  const periodo = montarElPanel(fondo.querySelector('[data-cal]'), modeloDelCalendario(new Date()));
  fondo.querySelector('[data-go]').addEventListener('click', () => cargar(cerrar, periodo, alElegir), { once: true });
};
