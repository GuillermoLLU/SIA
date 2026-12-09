import fs from 'node:fs';
import path from 'node:path';
import { FOTO, JIRA_DE_PRUEBA } from './constantes-e2e.js';

// la foto y los Jira de prueba en el workspace del bridge (sin Remedy ni Jira)
export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  fs.writeFileSync(path.join(carpeta, 'jira-prueba.json'), JSON.stringify(JIRA_DE_PRUEBA));
  return {};
};
