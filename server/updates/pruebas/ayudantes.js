export const baseCon = (single) => ({ from: () => ({ select: () => ({ eq: () => ({ single }) }) }) });

export const pedirVersion = async (rutas, db, method = 'GET') => {
  const respuestas = [];
  await rutas('1.0.0', { json: (res, status, body) => respuestas.push({ status, body }) })({ method }, {}, db);
  return respuestas[0];
};
