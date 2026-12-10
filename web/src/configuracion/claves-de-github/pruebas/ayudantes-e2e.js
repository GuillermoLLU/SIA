import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const abrirConexiones = async (pagina) => {
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.click(conMarca('abrir-conexiones'));
  await pagina.waitForSelector(conMarca('conexiones'), { state: 'visible' });
};
