import { asignadaA, nombreDe } from './ayudantes-reglas.js';
import { FORMULARIO, SIN_ELEGIR } from './constantes.js';

export const preparar = async (a) => {
  a.equipo = a.equipo.length ? a.equipo : await a.api.people();
};

export const olvidar = (a) => {
  a.ocupada = false;
  a.error = null;
};

const asignar = async (a, id) => {
  a.ocupada = true;
  a.error = null;
  a.alCambiar();
  try {
    await a.api.assign(a.abierta(), id);
    olvidar(a);
    a.avisar(asignadaA(nombreDe(a.equipo, id)));
    await a.alAsignar();
  } catch (error) {
    a.ocupada = false;
    a.error = error.message;
    a.alCambiar();
  }
};

export const alEnviar = (a, e) => {
  if (!e.target.matches(FORMULARIO)) return;
  e.preventDefault();
  const id = e.target.elements.to.value;
  if (id) return asignar(a, id);
  a.error = SIN_ELEGIR;
  a.alCambiar();
};
