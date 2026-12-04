import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearHilo } from '../hilo.js';

export const herramienta = (id) => ({ kind: 'tool', id, name: 'Read', summary: `Leyó ${id}`, detail: '{}' });

export const acabo = (id, text, error = false) => ({ kind: 'result', id, text, error });

export const planDe = ({ plan }) => `<i>${plan}</i>`;

export const tarjetaHtml = ({ plan }) => `<p data-marca="tarjeta">${plan}</p><details data-marca="detalle-de-la-tarjeta"><summary data-marca="ver-detalle">Ver detalle</summary>x</details>`;

export const montar = (t) => {
  conDom(t, '<div data-marca="conversacion"></div>');
  const casa = document.querySelector(conMarca('conversacion'));
  const pulsadas = [];
  const hilo = crearHilo({ casa, apiBase: '/api', tarjetas: { plan: { html: tarjetaHtml, alPulsar: (objetivo, fila) => pulsadas.push([objetivo.dataset.marca, fila.id]) } } });
  return { casa, hilo, pulsadas };
};

export const clicar = (elemento, detail) => {
  const evento = new window.MouseEvent('click', { bubbles: true, cancelable: true, detail });
  elemento.dispatchEvent(evento);
  return evento.defaultPrevented;
};

export const ids = (casa) => [...casa.children].map((fila) => fila.dataset.id);
