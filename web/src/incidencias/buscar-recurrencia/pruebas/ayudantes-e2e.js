import fs from 'node:fs';
import path from 'node:path';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { ENLACES, FOTO } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const conGrupo = (casa) => ({ ...conFoto(casa), SIA_E2E_ENLACES: JSON.stringify(ENLACES) });

export const enviadosA = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => {
    const paso = peticion.url().match(/\/issues\/INC5\/recurrence\/(\w+)$/);
    if (paso && peticion.method() === 'POST') cuerpos.push([paso[1], peticion.postDataJSON()]);
  });
  return cuerpos;
};

export const abrirElAsistente = async (pagina) => {
  await pagina.click('[data-list="doing"] [data-id="INC5"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(conMarca('buscar-recurrencia'));
  const soloElBoton = await pagina.locator('[data-marca="familia"].is-solo').count() === 1;
  await pagina.click(conMarca('buscar-recurrencia'));
  await pagina.waitForSelector('[data-recurrencia][data-paso="1"] [data-candidata]');
  return soloElBoton;
};

export const enPaso = (pagina, paso) => pagina.waitForSelector(`[data-recurrencia][data-paso="${paso}"]`);

export const candidatasDe = (pagina) => pagina.$$eval('[data-recurrencia] [data-cuerpo]:not([hidden]) [data-candidata]', (casillas) => casillas.map((casilla) => casilla.dataset.candidata));
