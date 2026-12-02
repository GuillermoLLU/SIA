import { desmarcar, marcar, rangosDe } from './ayudantes-marcas.js';
import { aBuscar, abreLaBusqueda, cuentaDe, enCirculo } from './ayudantes-reglas.js';
import { MARGEN_PX, NADA } from './constantes.js';

const contar = ({ cuenta, campo, rangos, indice }) => {
  cuenta.textContent = cuentaDe({ buscado: campo.value, indice, total: rangos.length });
  cuenta.classList.toggle('none', cuenta.textContent === NADA);
};

const mostrar = (e) => {
  contar(e);
  marcar(e.rangos, e.rangos[e.indice]);
};

const desplegar = (elemento) => {
  for (let plegado = elemento.closest('details'); plegado; plegado = plegado.parentElement.closest('details')) plegado.open = true;
};

const acercar = ({ hilo }, rango) => {
  const caja = rango.getBoundingClientRect();
  const vista = hilo.getBoundingClientRect();
  if (caja.top < vista.top + MARGEN_PX || caja.bottom > vista.bottom - MARGEN_PX) hilo.scrollTop += caja.top - vista.top - vista.height / 2;
};

const llegarA = (e, rango) => {
  desplegar(rango.startContainer.parentElement);
  acercar(e, rango);
};

const irA = (e, indice) => {
  e.indice = enCirculo(indice, e.rangos.length);
  if (e.indice >= 0) llegarA(e, e.rangos[e.indice]);
  mostrar(e);
};

export const buscar = (e) => {
  e.rangos = rangosDe(e.hilo, e.campo.value);
  const { top } = e.hilo.getBoundingClientRect();
  irA(e, Math.max(0, e.rangos.findIndex((rango) => rango.getBoundingClientRect().bottom >= top)));
};

const mover = (e, pasos) => irA(e, e.indice + pasos);

export const repasar = (e) => {
  if (e.barra.hidden) return;
  e.rangos = rangosDe(e.hilo, e.campo.value);
  e.indice = Math.min(Math.max(e.indice, 0), e.rangos.length - 1);
  mostrar(e);
};

const seleccionada = ({ hilo }) => {
  const seleccion = document.getSelection();
  return hilo.contains(seleccion.anchorNode) ? seleccion.toString() : '';
};

const abrir = (e) => {
  const buscado = aBuscar(seleccionada(e), e.campo.value);
  const hayQueBuscar = e.barra.hidden || buscado !== e.campo.value;
  e.campo.value = buscado;
  e.barra.hidden = false;
  e.campo.focus();
  e.campo.select();
  if (hayQueBuscar) buscar(e);
};

export const cerrar = (e) => {
  if (e.barra.hidden) return;
  e.barra.hidden = true;
  e.rangos = [];
  desmarcar();
  e.alCerrar();
};

export const alAtajo = (e, evento) => {
  if (!abreLaBusqueda(evento) || !e.casa.getClientRects().length) return;
  evento.preventDefault();
  evento.stopPropagation();
  abrir(e);
};

export const alTeclear = (e, evento) => {
  const accion = { Enter: () => mover(e, evento.shiftKey ? -1 : 1), Escape: () => cerrar(e) }[evento.key];
  if (!accion) return;
  evento.preventDefault();
  accion();
};

export const alPulsar = (e, evento) => {
  const boton = evento.target.closest('button');
  if (!boton) return;
  if (!boton.dataset.pasos) {
    cerrar(e);
    return;
  }
  mover(e, Number(boton.dataset.pasos));
  e.campo.focus();
};
