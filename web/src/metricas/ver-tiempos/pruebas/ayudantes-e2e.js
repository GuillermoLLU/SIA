import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const cargarEnElBridge = (pagina, texto) => pagina.evaluate(async (csv) => {
  const respuesta = await fetch(`http://localhost:${new URLSearchParams(location.search).get('api')}/api/metrics/csv?name=prueba.csv`, { method: 'POST', headers: { 'X-SIA-Auth': sessionStorage.getItem('sia-auth'), 'Content-Type': 'text/csv' }, body: csv });
  return respuesta.status;
}, texto);

export const desglose = (pagina, dim) => pagina.locator(`${conMarca(`tiempos-por-${dim}`)} [data-f^="${dim}:"]`).evaluateAll((filas) => filas.map((fila) => [...fila.cells].slice(0, 2).map((celda) => celda.innerText.trim())).sort());

export const modoElegido = (pagina) => pagina.locator(`${conMarca('modo-de-los-tiempos')} [aria-pressed="true"]`).getAttribute('data-times-mode');

export const barras = (pagina) => pagina.locator(`${conMarca('fases-de-los-tiempos')} [data-tip]`).count();
