import { conMarca } from './ayudantes-marcas.js';

export const abrirSkills = async (pagina) => {
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.click(conMarca('abrir-skills'));
  await pagina.locator('[data-skill="jira"]').waitFor();
};
