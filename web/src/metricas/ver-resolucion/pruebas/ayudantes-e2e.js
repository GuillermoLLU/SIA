import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const cargarEnElBridge = (pagina, texto) => pagina.evaluate(async (csv) => {
  const respuesta = await fetch(`http://localhost:${new URLSearchParams(location.search).get('api')}/api/metrics/csv?name=prueba.csv`, { method: 'POST', headers: { 'X-SIA-Auth': sessionStorage.getItem('sia-auth'), 'Content-Type': 'text/csv' }, body: csv });
  return respuesta.status;
}, texto);

export const tablas = (pagina) => Promise.all(['cuanto-tardan', 'resolucion-mes-a-mes', 'en-que-se-va-el-tiempo'].map((marca) => pagina.locator(conMarca(marca)).count()));

export const filaDeTodas = (pagina) => pagina.locator(`${conMarca('en-que-se-va-el-tiempo')} tbody tr:last-child`).innerText();
