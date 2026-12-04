import { createApi } from '../../../ui/api.js';
import { asentar, conDom, pulsar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearApertura } from '../abrir-la-issue.js';
import { ABIERTA, API_BASE, HTML, MESA, PIEZAS } from './constantes.js';

const respuesta = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status });

export const montar = (t, { conHueco = true } = {}) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('mesa'));
  const hueco = raiz.querySelector(conMarca('hueco'));
  const sucesos = [];
  const pedidas = [];
  const apertura = crearApertura(raiz, {
    api: createApi(API_BASE, () => ({}), { fetch: (url) => new Promise((llega) => { sucesos.push(['pide', decodeURIComponent(new URL(url).pathname.split('/').pop())]); pedidas.push(llega); }) }),
    pantalla: { abrir: (partes) => sucesos.push(['pinta', partes.issue.id]), huecoDelChat: () => (conHueco ? hueco : null) },
    seguimiento: { mostrar: () => '', pestana: () => '' },
    piezas: Object.fromEntries(PIEZAS.map((nombre) => [nombre, () => ''])),
    alArrancarElChat: () => sucesos.push(['arranca']),
    abrirChat: (donde, issue) => { sucesos.push(['chat', donde.dataset.marca, issue.id]); return { dispose: () => sucesos.push(['cierra-chat', issue.id]) }; },
    laMesa: () => MESA,
    alAbrir: () => sucesos.push(['al-abrir', apertura.abierta().id]),
    avisarDelFallo: (mensaje) => sucesos.push(['fallo', mensaje]),
  });
  const llega = async () => { pedidas.shift()(respuesta(ABIERTA)); await asentar(); };
  const falla = async (mensaje) => { pedidas.shift()(respuesta({ error: mensaje }, 500)); await asentar(); };
  return { raiz, hueco, sucesos, apertura, llega, falla };
};

export const clicar = (raiz, marca) => pulsar(raiz.querySelector(conMarca(marca)), 'click');

export const arrancarElChat = (hueco) => hueco.dispatchEvent(new window.Event('chat-open'));
