import fs from 'node:fs';
import { montarGestionDeEnlaces } from '../gestionar-enlaces.js';
import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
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

export const pieza = (selector) => document.querySelector(selector);

export const filas = () => [...document.querySelectorAll('#settings-links .dir-item')].map((fila) => fila.textContent.replace(/\s+/g, ' ').trim());

export const pulsar = async (selector) => {
  pieza(selector).click();
  await asentar();
};

export const mostrar = async (enlaces, puedeEditar) => {
  enlaces.show(true, puedeEditar);
  await asentar();
};

export const elegirProyecto = (valor) => {
  pieza('#link-f-project [name="project"]').value = valor;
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
  const entrada = pieza('#link-f-image');
  Object.defineProperty(entrada, 'files', { configurable: true, value: contenido === undefined ? [] : [new ventana.File([contenido], 'logo.png', { type: 'image/png' })] });
  entrada.dispatchEvent(new window.Event('change'));
  const mientras = pieza('#link-f-image-info').textContent;
  await ventana.happyDOM.waitUntilComplete();
  await asentar();
  return mientras;
};
