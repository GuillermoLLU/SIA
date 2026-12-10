import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const abrirElBoton = async (pagina) => {
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.waitForSelector(conMarca('claro-u-oscuro'), { state: 'visible' });
};

export const modo = (pagina) => pagina.evaluate(() => [document.documentElement.dataset.mode, document.documentElement.style.getPropertyValue('--bg')]);
