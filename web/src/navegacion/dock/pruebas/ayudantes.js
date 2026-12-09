import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { montarElDock } from '../dock.js';
import { HTML } from './constantes.js';

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const montar = (t, persona) => {
  conDom(t, HTML);
  const idas = [];
  montarElDock({ dock: pieza('dock'), botones: { issues: pieza('ir-a-la-mesa'), backlog: pieza('ir-al-backlog'), metrics: pieza('ir-a-metricas') }, persona, irA: (vista) => idas.push(vista) });
  return idas;
};

export const desplazar = (marca) => pieza(marca).dispatchEvent(new window.Event('scroll', { bubbles: true }));

export const atenuado = () => pieza('dock').classList.contains('dim');
