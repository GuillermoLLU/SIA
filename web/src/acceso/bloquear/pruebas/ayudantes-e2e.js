import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const arrastrarInicial = async (pagina) => {
  await pagina.locator(conMarca('abrir-configuracion')).waitFor();
  const inicial = await pagina.locator(conMarca('abrir-configuracion')).boundingBox();
  const recorrido = await pagina.locator(conMarca('recorrido-del-candado')).boundingBox();
  const y = inicial.y + inicial.height / 2;
  await pagina.mouse.move(inicial.x + inicial.width / 2, y);
  await pagina.mouse.down();
  await pagina.mouse.move(recorrido.x + recorrido.width + 40, y, { steps: 20 });
  await pagina.mouse.up();
};

export const elegirPin = async (pagina, pin, repetido) => {
  await pagina.fill(conMarca('pin'), pin);
  await pagina.fill(conMarca('repetir-pin'), repetido);
  await pagina.click(conMarca('aceptar'));
};
