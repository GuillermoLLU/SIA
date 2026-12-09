import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const abrirConfiguracion = async (pagina) => {
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.waitForSelector(conMarca('ventana-de-configuracion'), { state: 'visible' });
};
