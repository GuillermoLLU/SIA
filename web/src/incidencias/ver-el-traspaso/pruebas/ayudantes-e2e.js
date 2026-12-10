import fs from 'node:fs';
import path from 'node:path';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FOTO, TRASPASOS } from './constantes-e2e.js';

export const conTraspaso = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return { SIA_E2E_TRASPASOS: JSON.stringify(TRASPASOS) };
};

export const cajaALaVista = (pagina) => pagina.isVisible(conMarca('caja-del-traspaso'));
