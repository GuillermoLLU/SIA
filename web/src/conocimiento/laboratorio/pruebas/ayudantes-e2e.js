import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const abrirLaboratorio = async (pagina) => {
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.click(conMarca('abrir-skills'));
  await pagina.locator('[data-skill="faq"]').waitFor();
};

export const tarjetas = (pagina) => pagina.$$eval('[data-skill]', (lista, marca) => lista.map((tarjeta) => [tarjeta.dataset.skill, tarjeta.querySelector(marca).textContent]), conMarca('etiquetas-de-skill'));

export const botonDeVisibilidad = `${conMarca('visibilidad')} [data-pick-btn]`;

export const abrirSkill = async (pagina, id) => {
  const abierta = pagina.waitForResponse(`**/api/skills/${id}`);
  await pagina.click(`[data-skill="${id}"]`);
  await abierta;
};
