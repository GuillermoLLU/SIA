import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const cargarEnElBridge = (pagina, texto) => pagina.evaluate(async (csv) => {
  const respuesta = await fetch(`http://localhost:${new URLSearchParams(location.search).get('api')}/api/metrics/csv?name=prueba.csv`, { method: 'POST', headers: { 'X-SIA-Auth': sessionStorage.getItem('sia-auth'), 'Content-Type': 'text/csv' }, body: csv });
  return respuesta.status;
}, texto);

export const vistasPrevias = (pagina) => pagina.locator(conMarca('vista-previa')).count();

export const fichasDe = (pagina) => pagina.locator('[data-key]').evaluateAll((fichas) => fichas.map((ficha) => ficha.dataset.key));

export const contarImpresiones = (pagina) => pagina.evaluate(() => {
  const marco = document.querySelector('[data-marca="informe-de-la-vista-previa"]');
  window.impresiones = 0;
  marco.contentWindow.print = () => { window.impresiones += 1; };
});

export const impresiones = (pagina) => pagina.evaluate(() => window.impresiones);

export const estiloDelInforme = (pagina) => pagina.evaluate(() => document.querySelector('[data-marca="informe-de-la-vista-previa"]').contentDocument.documentElement.getAttribute('style'));
