import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const cargarEnElBridge = (pagina, texto) => pagina.evaluate(async (csv) => {
  const respuesta = await fetch(`http://localhost:${new URLSearchParams(location.search).get('api')}/api/metrics/csv?name=prueba.csv`, { method: 'POST', headers: { 'X-SIA-Auth': sessionStorage.getItem('sia-auth'), 'Content-Type': 'text/csv' }, body: csv });
  return respuesta.status;
}, texto);

export const modulos = (pagina) => pagina.locator(`${conMarca('pendientes-por-mo')} [data-f^="mo:"]`).evaluateAll((filas) => filas.map((fila) => [...fila.cells].slice(0, 2).map((celda) => celda.innerText.trim())));

export const filtrado = (pagina) => pagina.locator(conMarca('sabana-filtrada')).innerText();

export const filtrados = (pagina) => pagina.locator(conMarca('sabana-filtrada')).count();
