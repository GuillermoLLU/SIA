export const abrirAdministracion = async (pagina) => {
  await pagina.click('.top-ini');
  await pagina.click('button.settings-box[data-pane="administracion"]');
  await pagina.locator('#project-list li').first().waitFor();
};

export const filasEnPantalla = (pagina) => pagina.$$eval('#project-list li', (lista) => lista.map((fila) => fila.textContent.replace(/\s+/g, ' ').trim()));
