import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearCarga } from '../cargar-foto.js';
import { API_BASE, CABECERAS, CARGADA, FOTO_DE_HOY, HTML } from './constantes.js';

export const bridgeFalso = (responder) => {
  const llamadas = [];
  const fetch = async (url, { method, headers, body }) => {
    llamadas.push({ url, metodo: method, cabeceras: headers, cuerpo: body });
    const { status, body: respuesta } = await responder();
    return new Response(JSON.stringify(respuesta), { status });
  };
  return { api: createApi(API_BASE, () => CABECERAS, { fetch }), llamadas };
};

export const montar = (t, { responder = CARGADA } = {}) => {
  conDom(t, HTML);
  const { api, llamadas } = bridgeFalso(responder);
  const raiz = document.querySelector(conMarca('mesa'));
  const hoy = raiz.querySelector(conMarca('hoy'));
  const sucesos = [];
  const pintar = () => { hoy.innerHTML = `${carga.botonHtml()}${carga.fechaHtml(FOTO_DE_HOY)}`; };
  const carga = crearCarga(raiz, {
    api,
    avisar: (texto) => sucesos.push(['aviso', texto]),
    avisarDelFallo: (texto) => sucesos.push(['fallo', texto]),
    alEmpezar: () => { sucesos.push(['cargando']); pintar(); },
    alCargar: async () => { sucesos.push(['al día']); pintar(); },
  });
  pintar();
  return { raiz, carga, llamadas, sucesos, entradas: () => [...raiz.querySelectorAll('[data-csv]')] };
};

export const fichero = (nombre = 'consulta.csv', contenido = 'INCIDENTNUMBER\nINC1') => new File([contenido], nombre, { type: 'text/csv' });

export const elegir = async (entrada, ficheros) => {
  Object.defineProperty(entrada, 'files', { value: ficheros, configurable: true });
  entrada.dispatchEvent(new window.Event('change', { bubbles: true }));
  await asentar();
};

export const clicar = async (elemento) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  await asentar();
};

export const volverALaVentana = async () => {
  window.dispatchEvent(new window.Event('focus'));
  await asentar();
};
