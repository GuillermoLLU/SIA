import { createApi } from '../../../ui/api.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearAsignacion } from '../asignar-issue.js';
import { API_BASE, EQUIPO, HTML, SGA } from './constantes.js';

const respuesta = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status });

const asignada = async (asignar) => {
  try {
    return respuesta(await asignar());
  } catch (error) {
    return respuesta({ error: error.message }, 400);
  }
};

const pedirElEquipo = (sucesos, respuestas) => {
  sucesos.push(['pide el equipo']);
  return respuesta({ people: respuestas.shift() });
};

const asignarA = (sucesos, asignar, url, opciones) => {
  sucesos.push(['asigna', decodeURIComponent(new URL(url).pathname.split('/').at(-2)), JSON.parse(opciones.body).to]);
  return asignada(asignar);
};

export const montar = async (t, { equipo = [EQUIPO], asignar = () => Promise.resolve(null) } = {}) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('raiz'));
  const lateral = raiz.querySelector(conMarca('lateral'));
  const sucesos = [];
  const respuestas = [...equipo];
  const rutas = { GET: () => pedirElEquipo(sucesos, respuestas), POST: (url, opciones) => asignarA(sucesos, asignar, url, opciones) };
  const api = createApi(API_BASE, () => ({}), { fetch: async (url, opciones) => rutas[opciones.method](url, opciones) });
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
