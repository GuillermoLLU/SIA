export const abrirRoles = async (pagina) => {
  await pagina.click('.top-ini');
  await pagina.click('.settings-box[data-pane="equipo"]');
  await pagina.click('[data-act="roles"]');
  await pagina.waitForSelector('[data-new-role]:visible');
};

export const panelAbierto = (pagina) => pagina.waitForSelector('.pp-drawer.in [data-rname]');
