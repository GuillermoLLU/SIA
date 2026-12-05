import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const cargarEnElBridge = (pagina, texto) => pagina.evaluate(async (csv) => {
  const respuesta = await fetch(`http://localhost:${new URLSearchParams(location.search).get('api')}/api/metrics/csv?name=prueba.csv`, { method: 'POST', headers: { 'X-SIA-Auth': sessionStorage.getItem('sia-auth'), 'Content-Type': 'text/csv' }, body: csv });
  return respuesta.status;
}, texto);

export const tablas = (pagina) => Promise.all(['cuando-pasan-a-en-curso', 'slas-mes-a-mes', 'modo-de-slas'].map((marca) => pagina.locator(conMarca(marca)).count()));

export const filaDeTodas = (pagina) => pagina.locator(`${conMarca('cuando-pasan-a-en-curso')} tbody tr:last-child`).innerText();
