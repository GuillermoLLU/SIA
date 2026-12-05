import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const cargarEnElBridge = (pagina, texto) => pagina.evaluate(async (csv) => {
  const respuesta = await fetch(`http://localhost:${new URLSearchParams(location.search).get('api')}/api/metrics/csv?name=prueba.csv`, { method: 'POST', headers: { 'X-SIA-Auth': sessionStorage.getItem('sia-auth'), 'Content-Type': 'text/csv' }, body: csv });
  return respuesta.status;
}, texto);

export const selectores = (pagina) => pagina.locator(conMarca('modo-de-modulos')).count();

export const modoElegido = (pagina) => pagina.locator(`${conMarca('modo-de-modulos')} [aria-pressed="true"]`).getAttribute('data-mod-mode');

export const ayudaDelPeriodo = (pagina) => pagina.locator(`${conMarca('modo-de-modulos')} [data-mod-mode="past"]`).getAttribute('data-tip');

export const volverALasVistas = (pagina) => pagina.evaluate(() => document.querySelector('[data-marca="ir-a-metricas"]').click());
