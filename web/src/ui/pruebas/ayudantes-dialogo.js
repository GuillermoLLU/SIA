import { enFila } from '../en-fila.js';
import { asentar } from './ayudantes-dom.js';

export const relojDePrueba = (t) => t.mock.timers.enable({ apis: ['setTimeout'] });

export const dejarReposar = async (t) => {
  await asentar();
  t.mock.timers.tick(500);
  await asentar();
};

export const pieza = (selector) => document.querySelector(selector);

export const abierto = () => !pieza('#dialog-overlay').hidden;

export const tapado = () => abierto() && pieza('.modal').hidden;

export const botones = () => [...document.querySelectorAll('#dialog-actions button')].map((boton) => [boton.className, boton.textContent]);

export const filaDePrueba = () => {
  const pasos = [];
  const cierres = [];
  const reposos = [];
  let tapados = 0;
  const abrir = enFila((opciones) => {
    pasos.push(opciones);
    return new Promise((cerrar) => cierres.push(cerrar));
  }, {
    reposar: () => new Promise((listo) => reposos.push(listo)),
    tapar: async (fin) => {
      tapados += 1;
      await fin;
      tapados -= 1;
    },
  });
  return {
    abrir,
    pasos,
    tapados: () => tapados,
    cerrar: async (valor) => {
      cierres.at(-1)(valor);
      await asentar();
    },
    reposar: async () => {
      reposos.at(-1)();
      await asentar();
    },
  };
};
