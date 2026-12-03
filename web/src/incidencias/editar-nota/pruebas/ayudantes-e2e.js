import fs from 'node:fs';
import path from 'node:path';
import { FOTO, NOTA_PROPIA } from './constantes-e2e.js';

export const conFotoYNota = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return { SIA_E2E_NOTAS: JSON.stringify([{ ...NOTA_PROPIA, created_at: new Date().toISOString() }]) };
};

export const cambiosEnviados = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'PUT' && peticion.url().endsWith('/issues/INC1/notes/7')) cuerpos.push(peticion.postDataJSON()); });
  return cuerpos;
};
