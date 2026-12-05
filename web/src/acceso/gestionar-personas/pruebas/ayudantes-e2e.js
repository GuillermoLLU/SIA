export const abrirEquipo = async (pagina) => {
  await pagina.click('.top-ini');
  await pagina.click('.settings-box[data-pane="equipo"]');
};

export const deLaBase = async (pedir, email) => (await pedir('/users')).users.filter((persona) => persona.email === email);
