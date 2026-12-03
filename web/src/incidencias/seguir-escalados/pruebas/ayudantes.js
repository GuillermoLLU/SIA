import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearSeguimientoDeEscalados } from '../seguir-escalados.js';
import { AHORA, ESCALADO, HTML, PENDIENTE, REFRESCAR } from './constantes.js';

const DATOS = { mias: [{ ...PENDIENTE, claimed: true }], escalados: { checkedAt: null, items: [ESCALADO] }, ahora: AHORA };

export const montar = (t, { alAbrir = async () => {} } = {}) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('mesa'));
  const columnas = raiz.querySelector(conMarca('columnas'));
  const sucesos = [];
  const pintar = () => { columnas.innerHTML = escalados.tarjetaHtml(DATOS); };
  const escalados = crearSeguimientoDeEscalados(raiz, {
    refrescar: REFRESCAR,
    avisarDelFallo: (texto) => sucesos.push(['fallo', texto]),
    alElegir: () => { sucesos.push(['repintada']); pintar(); },
    alTraspasar: async (id) => { sucesos.push(['traspasar', id]); await alAbrir(); },
    alReasignar: async (id) => { sucesos.push(['reasignar', id]); await alAbrir(); },
  });
  pintar();
  return { raiz, escalados, sucesos, de: (selector) => raiz.querySelector(selector), elegida: () => raiz.querySelector('[aria-selected="true"]').dataset.follow };
};

export const clicar = async (elemento) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  await asentar();
};

export const fallaAlAbrir = async (mensaje) => {
  throw new Error(mensaje);
};

export const issue = (cambios = {}) => ({ ...PENDIENTE, ...cambios });
