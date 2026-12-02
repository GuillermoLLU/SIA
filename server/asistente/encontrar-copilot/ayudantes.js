import path from 'node:path';
import { EXTENSIONES_DE_WINDOWS, ORDEN } from './constantes.js';

export const candidatas = ({ isWin, env: { PATH = '', PATHEXT = EXTENSIONES_DE_WINDOWS } }) => {
  const { delimiter, join } = isWin ? path.win32 : path.posix;
  const extensiones = isWin ? [...PATHEXT.split(';').filter(Boolean), ''] : [''];
  return PATH.split(delimiter).filter(Boolean).flatMap((carpeta) => extensiones.map((extension) => join(carpeta, `${ORDEN}${extension}`)));
};
