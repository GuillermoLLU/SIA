export const abrirLaboratorio = async (pagina) => {
  await pagina.click('.top-ini');
  await pagina.click('button.settings-box[data-pane="skills"]');
  await pagina.locator('#lab-cards .lab-card', { hasText: 'FAQ' }).waitFor();
};

export const tarjetas = (pagina) => pagina.$$eval('#lab-cards .lab-card:not(.new)', (lista) => lista.map((tarjeta) => [tarjeta.querySelector('.lab-card-title').textContent, tarjeta.querySelector('.badge.scope').textContent]));

export const visibilidad = (pagina) => pagina.textContent('#lab-scope-btn');

export const aceptar = (pagina) => pagina.click('#dialog-actions .lab-btn.primary');

export const lento = (pagina, ruta) => pagina.route(ruta, async (peticion) => {
  await new Promise((listo) => { setTimeout(listo, 1500); });
  await peticion.continue();
});
