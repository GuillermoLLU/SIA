import { conDom, pulsar, vaciarColas } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearApertura } from '../abrir-la-issue.js';
import { ABIERTA, HTML, MESA } from './constantes.js';

const PIEZAS = ['barra', 'datos', 'detalle', 'relacionadas', 'cabecera', 'cabeceraEscalada', 'grandes'];

export const montar = (t, { conHueco = true } = {}) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('mesa'));
  const hueco = raiz.querySelector(conMarca('hueco'));
  const sucesos = [];
  const pedidas = [];
  const apertura = crearApertura(raiz, {
    api: { get: (id) => new Promise((llega, falla) => { sucesos.push(['pide', id]); pedidas.push({ llega, falla }); }) },
    pantalla: { abrir: (partes) => sucesos.push(['pinta', partes.issue.id]), huecoDelChat: () => (conHueco ? hueco : null) },
    seguimiento: { mostrar: () => '', pestana: () => '' },
    piezas: Object.fromEntries(PIEZAS.map((nombre) => [nombre, () => ''])),
    alArrancarElChat: () => sucesos.push(['arranca']),
    abrirChat: (donde, issue) => { sucesos.push(['chat', donde.dataset.marca, issue.id]); return { dispose: () => sucesos.push(['cierra-chat', issue.id]) }; },
    laMesa: () => MESA,
    alAbrir: (issue) => sucesos.push(['al-abrir', issue.id]),
    avisarDelFallo: (mensaje) => sucesos.push(['fallo', mensaje]),
  });
  const llega = async () => { pedidas.shift().llega(ABIERTA); await vaciarColas(); };
  const falla = async (mensaje) => { pedidas.shift().falla(new Error(mensaje)); await vaciarColas(); };
  return { raiz, hueco, sucesos, apertura, llega, falla };
};

export const clicar = (raiz, marca) => pulsar(raiz.querySelector(conMarca(marca)), 'click');

export const arrancarElChat = (hueco) => hueco.dispatchEvent(new window.Event('chat-open'));
