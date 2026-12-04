import { avisoDeLoHecho } from './ayudantes-reglas.js';

export const acabar = async (e, hecha) => {
  const aviso = avisoDeLoHecho(hecha, e.issue);
  await e.alEscalar();
  e.avisar(aviso);
};
