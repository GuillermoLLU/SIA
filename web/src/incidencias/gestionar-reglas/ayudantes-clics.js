import { conCriterio, guardarApagado, hayCambios, sinCriterio } from './ayudantes-reglas.js';
import { listaHtml } from './ayudantes-vista.js';
import { pintar } from './ayudantes-pantalla.js';

const alternar = (p, ficha) => {
  p.borrador = (ficha.closest('[data-chosen]') ? sinCriterio : conCriterio)(p.borrador, ficha.dataset.chip);
  pintar(p);
};

export const alPulsarUnaFicha = (p, evento) => {
  const ficha = evento.target.closest('.pr-chip.act');
  if (ficha && evento.detail < 2) alternar(p, ficha);
};

export const alPulsarUnBoton = (acciones, evento) => {
  const boton = evento.target.closest('button');
  const accion = boton && Object.keys(acciones).find((nombre) => boton.hasAttribute(`data-${nombre}`));
  if (accion) acciones[accion](boton);
};

export const alTeclear = (p, evento) => {
  if ((evento.key !== 'Enter' && evento.key !== ' ') || !evento.target.matches('.pr-chip.act')) return;
  evento.preventDefault();
  alternar(p, evento.target);
};

const encenderElPie = (p) => {
  const cambiada = hayCambios(p.actual, p.borrador);
  p.host.querySelector('[data-save]').disabled = guardarApagado(p, cambiada);
  p.host.querySelector('[data-discard]').disabled = !cambiada;
};

const ponerAlDiaLaLista = (p) => {
  p.host.querySelector('.pr-items').innerHTML = listaHtml(p);
};

export const alEscribirElNombre = (p, evento) => {
  p.borrador.name = evento.target.value;
  encenderElPie(p);
  if (!p.actual) ponerAlDiaLaLista(p);
};
