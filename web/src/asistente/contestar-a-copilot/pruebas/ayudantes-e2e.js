import assert from 'node:assert/strict';

export const contestaciones = async ({ recibido, hasta }, pedida) => {
  const suyas = () => recibido().filter(({ id, method }) => id === pedida && !method);
  await hasta(() => assert.ok(suyas().length));
  return suyas();
};
