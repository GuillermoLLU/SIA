import { conMarca, esHoja, marcaDe, marcar } from './ayudantes-ganchos.js';
import { HOJA_VACIA, REGISTRO } from './constantes.js';

export const crearGanchos = (mutantes) => ({
  resolve: (especificador, contexto, siguiente) => {
    const marca = contexto.parentURL ? marcaDe(contexto.parentURL) : null;
    if (marca === null) return siguiente(especificador, contexto);
    if (especificador === 'node:test' && !contexto.parentURL.startsWith(REGISTRO)) return { url: conMarca(REGISTRO, marca), format: 'module', shortCircuit: true };
    return marcar(siguiente(especificador, contexto), marca);
  },
  load: (url, contexto, siguiente) => {
    if (esHoja(url)) return HOJA_VACIA;
    const mutante = mutantes.get(marcaDe(url));
    return mutante && url === conMarca(mutante.url, marcaDe(url)) ? { format: 'module', source: mutante.fuente, shortCircuit: true } : siguiente(url, contexto);
  },
});
