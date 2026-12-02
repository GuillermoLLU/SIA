import fs from 'node:fs';
import { montarGestionDeEnlaces } from '../gestionar-enlaces.js';
import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { API_BASE, INDEX } from './constantes.js';

const fragmentos = () => {
  const html = fs.readFileSync(INDEX, 'utf8');
  return [/<div class="modal-overlay" id="link-notes-modal"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/, /<aside class="settings-links"[\s\S]*?<\/aside>/].map((patron) => html.match(patron)[0]).join('');
};

export const montar = (t, { rutas = {}, confirmar = true } = {}) => {
  const ventana = conDom(t, fragmentos());
  const llamadas = redFalsa(t, rutas);
  const lados = [];
  const confirmaciones = [];
  const alAbrir = [];
  const enlaces = montarGestionDeEnlaces({
    api: createApi(API_BASE, () => ({})),
    dialogs: { confirm: async (...argumentos) => { confirmaciones.push(argumentos); return confirmar; } },
    settings: { showSide: (lado) => lados.push(lado), onOpen: (accion) => alAbrir.push(accion) },
  });
  return { ventana, llamadas, lados, confirmaciones, enlaces, abrirConfiguracion: () => alAbrir.forEach((accion) => accion()) };
};

export const pieza = (nombre) => document.querySelector(conMarca(nombre));

export const filas = () => [...document.querySelectorAll('[data-enlace]')].map((fila) => fila.textContent.replace(/\s+/g, ' ').trim());

export const pulsar = async (nombre) => {
  pieza(nombre).click();
  await asentar();
};

export const accionesDe = (accion) => [...document.querySelectorAll(`[data-act="${accion}"]`)];

export const pulsarAccion = async (accion, indice = 0) => {
  accionesDe(accion)[indice].click();
  await asentar();
};

export const mostrar = async (enlaces, puedeEditar) => {
  enlaces.show(true, puedeEditar);
  await asentar();
};

const opciones = () => [...pieza('proyecto-del-enlace').querySelectorAll('[data-pick-opt]')];

export const proyectoElegido = () => opciones().find((opcion) => opcion.getAttribute('aria-selected') === 'true').dataset.pickOpt;

export const botonDeProyecto = () => pieza('proyecto-del-enlace').querySelector('[data-pick-btn]');

export const abrirProyectos = async () => {
  botonDeProyecto().click();
  await asentar();
};

export const elegirProyecto = async (valor) => {
  opciones().find((opcion) => opcion.dataset.pickOpt === valor).click();
  await asentar();
};

export const llamadasA = (llamadas) => llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]);

const sustituir = (t, nombre, valor) => {
  const antes = globalThis[nombre];
  globalThis[nombre] = valor;
  t.after(() => { globalThis[nombre] = antes; });
};

export const imagenFalsa = (t, { ancho, alto, falla = false }) => {
  sustituir(t, 'Image', function Imagen() {
    Object.assign(this, { width: ancho, height: alto });
    Object.defineProperty(this, 'src', { set: () => setImmediate(() => (falla ? this.onerror() : this.onload())) });
  });
};

export const lectorQueFalla = (t) => {
  sustituir(t, 'FileReader', function Lector() {
    this.readAsDataURL = () => setImmediate(() => this.onerror());
  });
};

export const lectorDeVerdad = (t, ventana) => sustituir(t, 'FileReader', ventana.FileReader);

const lienzo = (dibujos, encogida) => ({
  getContext: (tipo) => ({ drawImage: (...argumentos) => dibujos.push([tipo, ...argumentos.slice(1)]) }),
  toDataURL: (...formato) => {
    dibujos.push(formato);
    return encogida;
  },
});

export const lienzoFalso = (t, encogida) => {
  const crear = document.createElement.bind(document);
  const dibujos = [];
  t.mock.method(document, 'createElement', (etiqueta) => (etiqueta === 'canvas' ? lienzo(dibujos, encogida) : crear(etiqueta)));
  return dibujos;
};

export const elegirFichero = async (ventana, contenido) => {
  const entrada = pieza('fichero-de-imagen');
  Object.defineProperty(entrada, 'files', { configurable: true, value: contenido === undefined ? [] : [new ventana.File([contenido], 'logo.png', { type: 'image/png' })] });
  entrada.dispatchEvent(new window.Event('change'));
  const mientras = pieza('aviso-de-imagen').textContent;
  await ventana.happyDOM.waitUntilComplete();
  await asentar();
  return mientras;
};
