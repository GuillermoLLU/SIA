import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes.js';

export const jiraDePrueba = (t, estados) => {
  const fichero = path.join(carpetaTemporal(t), 'jira-prueba.json');
  fs.writeFileSync(fichero, JSON.stringify(estados));
  return fichero;
};
