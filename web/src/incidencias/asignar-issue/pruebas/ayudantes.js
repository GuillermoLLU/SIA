import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearAsignacion } from '../asignar-issue.js';
import { EQUIPO, HTML, SGA } from './constantes.js';

export const montar = async (t, { equipo = [EQUIPO], asignar = () => Promise.resolve(null) } = {}) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('raiz'));
  const lateral = raiz.querySelector(conMarca('lateral'));
  const sucesos = [];
  const respuestas = [...equipo];
  const api = {
    people: async () => { sucesos.push(['pide el equipo']); return respuestas.shift(); },
    assign: (id, to) => { sucesos.push(['asigna', id, to]); return asignar(); },
  };
  const asignacion = crearAsignacion(raiz, {
    api,
    avisar: (texto) => sucesos.push(['avisa', texto]),
    abierta: () => SGA.id,
    alCambiar: () => { sucesos.push(['cambia']); lateral.innerHTML = asignacion.errorHtml() + asignacion.formularioHtml(SGA); },
    alAsignar: async () => { sucesos.push(['asignada']); },
  });
  await asignacion.preparar();
  lateral.innerHTML = asignacion.formularioHtml(SGA);
  return { raiz, lateral, sucesos, asignacion };
};

export const elegir = (lateral, id) => {
  lateral.querySelector('[data-assign-form] [name="to"]').value = id;
};

export const enviar = (formulario) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  formulario.dispatchEvent(evento);
  return evento;
};

export const formulario = (lateral) => lateral.querySelector('[data-assign-form]');

export const error = (lateral) => lateral.querySelector(conMarca('error-de-asignar'))?.textContent ?? null;

export const boton = (lateral) => {
  const b = lateral.querySelector('[data-assign-form] [type="submit"]');
  return [b.disabled, b.textContent];
};
