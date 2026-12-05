export const echado = async (pedir) => {
  await pedir('/lock/on', { method: 'POST', body: { key: '1234' } });
};
