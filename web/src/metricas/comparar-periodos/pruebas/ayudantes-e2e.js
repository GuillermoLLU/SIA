import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const cargarEnElBridge = (pagina, texto) => pagina.evaluate(async (csv) => {
  const respuesta = await fetch(`http://localhost:${new URLSearchParams(location.search).get('api')}/api/metrics/csv?name=prueba.csv`, { method: 'POST', headers: { 'X-SIA-Auth': sessionStorage.getItem('sia-auth'), 'Content-Type': 'text/csv' }, body: csv });
  return respuesta.status;
}, texto);

export const comparacion = (pagina) => pagina.locator(conMarca('frente-a-otro-periodo')).innerText();
