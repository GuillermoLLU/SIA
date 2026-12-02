export const vectorizar = async (prefijo, texto) => `[${prefijo} ${texto}]`;

export const sinModelo = async () => {
  throw new Error('sin red');
};
