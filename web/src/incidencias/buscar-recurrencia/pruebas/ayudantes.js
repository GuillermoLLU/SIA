import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearBusquedaDeRecurrencia } from '../buscar-recurrencia.js';
import { API_BASE, HTML, ID, LOGO, RUTAS } from './constantes.js';

export const montar = async (t, { rutas = {} } = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, { ...RUTAS, ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const cerrarVentana = () => {
    sucesos.push(['cerrada']);
    raiz.querySelector(conMarca('hueco')).innerHTML = '';
  };
  const busqueda = crearBusquedaDeRecurrencia(raiz, {
    api: createApi(API_BASE, () => ({})),
    logo: LOGO,
    avisar: (texto) => sucesos.push(['aviso', texto]),
    hueco: () => raiz.querySelector(conMarca('hueco')),
    alSalir: (id) => sucesos.push(['salida', id]),
    alVincular: () => sucesos.push(['vinculada']),
    alCambiar: (issue, familia) => sucesos.push(['cambiada', issue, familia]),
    alAbrirPadre: (padre) => sucesos.push(['padre', padre]),
  });
  busqueda.abrir({ id: ID }, cerrarVentana);
  await asentar();
  return {
    raiz,
    llamadas,
    sucesos,
    busqueda,
    cerrarVentana,
    formulario: () => raiz.querySelector('[data-recurrencia]'),
    visibles: (selector) => raiz.querySelectorAll(`[data-cuerpo]:not([hidden]) ${selector}`),
    boton: (marca) => raiz.querySelector(conMarca(marca)),
    error: () => {
      const caja = raiz.querySelector(conMarca('error-de-la-recurrencia'));
      return caja.hidden ? null : caja.textContent;
    },
  };
};

export const clicar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

export const mandar = (formulario) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  formulario.dispatchEvent(evento);
  return evento;
};

export const marcar = (m, valor) => {
  m.raiz.querySelector(`[data-candidata="${valor}"]`).checked = true;
};

export const escribirProblema = (m, texto) => {
  const caja = m.raiz.querySelector(conMarca('problema-del-grupo'));
  caja.value = texto;
  caja.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const enviados = (m) => m.llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]);

export const estados = (m) => [...m.raiz.querySelectorAll('[data-marca="pasos-de-la-recurrencia"] li')].map((paso) => paso.dataset.estado);

export const titulo = (m) => m.boton('titulo-del-paso').textContent;
