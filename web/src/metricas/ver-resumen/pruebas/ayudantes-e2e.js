import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const cargarEnElBridge = (pagina, texto) => pagina.evaluate(async (csv) => {
  const respuesta = await fetch(`http://localhost:${new URLSearchParams(location.search).get('api')}/api/metrics/csv?name=prueba.csv`, { method: 'POST', headers: { 'X-SIA-Auth': sessionStorage.getItem('sia-auth'), 'Content-Type': 'text/csv' }, body: csv });
  return respuesta.status;
}, texto);

export const partes = (pagina) => Promise.all(['corona-del-resumen', 'a-vigilar'].map((marca) => pagina.locator(conMarca(marca)).count()));

export const totalDeLaCorona = (pagina) => pagina.locator(`${conMarca('corona-del-resumen')} tr.mt-dn-sum`).innerText();
