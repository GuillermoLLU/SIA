import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const abrirPriorizacion = async (pagina) => {
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.click(conMarca('abrir-priorizacion'));
  await pagina.waitForSelector(`${conMarca('regla')}.on`);
};

export const reglasDe = async (pedir) => (await pedir('/backlog/rules')).rules.map(({ label, criteria }) => [label, criteria]);

export const contar = (pagina, metodo) => {
  const peticiones = [];
  pagina.on('request', (peticion) => { if (peticion.method() === metodo && peticion.url().includes('/backlog/rules')) peticiones.push(peticion.url()); });
  return peticiones;
};
