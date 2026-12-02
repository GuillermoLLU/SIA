import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

const vivo = (pid) => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};

export const vivos = (pids) => pids.filter(vivo);

export const ordenar = async (pagina, texto) => {
  await pagina.keyboard.press('ControlOrMeta+k');
  await pagina.fill(conMarca('describir-skill'), texto);
  await pagina.press(conMarca('describir-skill'), 'Enter');
};

export const cerrarChat = async (pagina) => {
  await pagina.click(conMarca('nuevo-chat'));
  await pagina.click(conMarca('aceptar'));
};
