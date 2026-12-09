import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearBuscadorDeRelaciones } from '../buscar-relaciones.js';
import { API_BASE, HTML, ISSUE } from './constantes.js';

export const ok = (cuerpo) => () => ({ status: 200, body: cuerpo });
export const ko = (mensaje, status = 409) => () => ({ status, body: { error: mensaje } });

export const montar = (t, rutas) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, rutas);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const abierta = { issue: ISSUE };
  const buscador = crearBuscadorDeRelaciones(raiz, {
    api: createApi(API_BASE, () => ({})),
    avisar: (texto) => sucesos.push(['aviso', texto]),
    avisarDelFallo: (texto) => sucesos.push(['fallo', texto]),
    issueAbierta: () => abierta.issue,
    alRelacionar: async (id) => { sucesos.push(['relacionada', id]); abierta.issue = { ...abierta.issue }; },
  });
  const pedidas = () => llamadas.map(({ clave, cuerpo }) => (cuerpo === undefined ? clave : [clave, cuerpo]));
  return { raiz, buscador, llamadas, pedidas, sucesos, abierta, ventana: () => raiz.querySelector(conMarca('ventana-de-relaciones')) };
};

export const pulsar = async (elemento) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  await asentar();
};

export const enMarca = (raiz, marca) => raiz.querySelector(conMarca(marca));

export const cambiarCampo = async (raiz, nombre, valor, tipo = 'input') => {
  const campo = raiz.querySelector(`[name="${nombre}"]`);
  campo.value = valor;
  campo.dispatchEvent(new window.Event(tipo, { bubbles: true }));
  await asentar();
};

export const marcar = async (raiz, nombre, valor, marcada = true) => {
  const campo = raiz.querySelector(`[name="${nombre}"][value="${valor}"]`);
  campo.checked = marcada;
  campo.dispatchEvent(new window.Event('change', { bubbles: true }));
  await asentar();
};

export const enviar = async (raiz) => {
  raiz.querySelector('[data-rel-form]').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  await asentar();
};

export const errorDe = (raiz) => {
  const caja = enMarca(raiz, 'error-de-relaciones');
  return caja.hidden ? null : caja.textContent;
};

export const ids = (raiz, marca) => [...raiz.querySelectorAll(`${conMarca(marca)} input`)].map((i) => i.value);
