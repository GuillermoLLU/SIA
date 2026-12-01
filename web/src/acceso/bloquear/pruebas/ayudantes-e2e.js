export const arrastrarInicial = async (pagina) => {
  const inicial = await pagina.locator('.top-ini').boundingBox();
  const recorrido = await pagina.locator('.top-user').boundingBox();
  const y = inicial.y + inicial.height / 2;
  await pagina.mouse.move(inicial.x + inicial.width / 2, y);
  await pagina.mouse.down();
  await pagina.mouse.move(recorrido.x + recorrido.width + 40, y, { steps: 20 });
  await pagina.mouse.up();
};

export const elegirPin = async (pagina, pin, repetido) => {
  await pagina.fill('#lock-dlg-1', pin);
  await pagina.fill('#lock-dlg-2', repetido);
  await pagina.getByRole('button', { name: 'Guardar y bloquear' }).click();
};
