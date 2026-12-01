export const abrirSeguridad = async (pagina) => {
  await pagina.click('.top-ini');
  await pagina.click('.settings-box[data-pane="seguridad"]');
  await pagina.waitForSelector('#lock-new:visible');
};

export const guardarPin = async (pagina, pin, repetido) => {
  await pagina.fill('#lock-new', pin);
  await pagina.fill('#lock-new2', repetido);
  await pagina.click('#lock-save');
};
