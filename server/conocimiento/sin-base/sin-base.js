import { SIN_BASE } from './constantes.js';

export const clienteSinBase = () => {
  const resultado = { data: null, error: { message: SIN_BASE, code: 'NO_DB' }, count: null };
  const cadena = new Proxy({}, {
    get: (_, propiedad) => (propiedad === 'then' ? (...seguir) => Promise.resolve(resultado).then(...seguir) : () => cadena),
  });
  return cadena;
};
