import fs from 'node:fs';
import path from 'node:path';
import { ENLACES, FOTO } from './constantes-e2e.js';

export const conGrupo = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return { SIA_E2E_ENLACES: JSON.stringify(ENLACES) };
};

export const enviadosA = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => {
    const paso = peticion.url().match(/\/issues\/INC5\/recurrence\/(\w+)$/);
    if (paso && peticion.method() === 'POST') cuerpos.push([paso[1], peticion.postDataJSON()]);
  });
  return cuerpos;
};

export const sueltasDe = (pagina) => pagina.$$eval('[data-anadir-al-grupo] [data-cuerpo="2"] [data-candidata]', (casillas) => casillas.map((casilla) => casilla.dataset.candidata));
