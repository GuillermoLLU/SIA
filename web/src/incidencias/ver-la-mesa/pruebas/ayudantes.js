import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearMesa } from '../ver-la-mesa.js';
import { piezasQueApuntan } from './ayudantes-puras.js';
import { DATOS, HTML } from './constantes.js';

export const montar = (t, respuestas = [DATOS]) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const cola = [...respuestas];
  const api = { desk: async () => { sucesos.push('pedida'); const r = cola.length > 1 ? cola.shift() : cola[0]; if (r instanceof Error) throw r; return r; } };
  const ocupacion = { ocupada: false };
  const mesa = crearMesa(raiz, { api, piezas: piezasQueApuntan().piezas, ocupadas: [() => ocupacion.ocupada], alPintar: () => sucesos.push('al-pintar'), alVolverConLaIssue: () => sucesos.push('volver-a-la-issue') });
  return { raiz, mesa, sucesos, ocupacion, cola };
};

export const pintada = (raiz) => Boolean(raiz.querySelector(conMarca('la-mesa')));

export const tic = async (t) => {
  t.mock.timers.tick(15000);
  await asentar();
};

export const entrando = (raiz) => raiz.classList.contains('iss-enter');

export const pedidasEn = (sucesos) => sucesos.filter((suceso) => suceso === 'pedida').length;
