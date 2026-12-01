import { globs } from '../compartido/globs.js';
import { PATRON_UNITARIAS, SIN_ESTILOS } from '../compartido/constantes.js';
import { CARPETA_INCREMENTAL, EXCLUIR_DE_MUTAR, OPCIONES_BASE } from './constantes.js';
import { huella } from './ayudantes.js';

export const opcionesMutacion = (carpetas) => ({
  ...OPCIONES_BASE,
  mutate: [...carpetas.map((carpeta) => `${carpeta}/**/*.js`), ...EXCLUIR_DE_MUTAR],
  tap: { testFiles: globs(carpetas, PATRON_UNITARIAS), nodeArgs: ['--import', SIN_ESTILOS] },
  incrementalFile: `${CARPETA_INCREMENTAL}/${huella(carpetas)}.json`,
});
