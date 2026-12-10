import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const arrastrarUnPoco = async (pagina) => {
  const inicial = await pagina.locator(conMarca('abrir-configuracion')).boundingBox();
  const y = inicial.y + inicial.height / 2;
  await pagina.mouse.move(inicial.x + inicial.width / 2, y);
  await pagina.mouse.down();
  await pagina.mouse.move(inicial.x + inicial.width / 2 + 30, y, { steps: 5 });
  await pagina.mouse.up();
};

export const estado = (pagina) => pagina.evaluate(() => [document.body.classList.contains('slide-lock'), document.body.style.getPropertyValue('--veil')]);
