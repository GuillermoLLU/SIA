import fs from 'node:fs';
import path from 'node:path';
import { ANTECEDENTES, FOTO } from './constantes-e2e.js';

export const conFotoYAntecedentes = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return { SIA_E2E_ANTECEDENTES: JSON.stringify(ANTECEDENTES) };
};

export const quitadosEnviados = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'DELETE' && peticion.url().endsWith('/issues/INC5/backgrounds')) cuerpos.push(peticion.postDataJSON()); });
  return cuerpos;
};
