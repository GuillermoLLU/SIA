import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const abrirSeguridad = async (pagina) => {
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.click(conMarca('abrir-seguridad'));
  await pagina.locator(conMarca('pin-nuevo')).waitFor();
};

export const guardarPin = async (pagina, pin, repetido) => {
  await pagina.fill(conMarca('pin-nuevo'), pin);
  await pagina.fill(conMarca('repetir-pin-nuevo'), repetido);
  await pagina.click(conMarca('guardar-pin'));
};
