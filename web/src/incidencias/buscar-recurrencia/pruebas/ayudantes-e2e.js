import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FALSO } from './constantes-copilot.js';
import { FOTO } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const conFotoYCopilot = (casa) => {
  const bin = path.join(casa, 'bin');
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(FALSO.href)});\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(bin, 'copilot.cmd'), `@"${process.execPath}" "${fileURLToPath(FALSO)}" %*\r\n`);
  return { ...conFoto(casa), PATH: `${bin}${path.delimiter}${process.env.PATH}` };
};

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
  await pagina.waitForSelector(conMarca('buscar-relaciones'));
  const soloElBoton = await pagina.locator('[data-marca="familia"].is-solo').count() === 1;
  await pagina.click(conMarca('buscar-relaciones'));
  await pagina.waitForSelector('[data-recurrencia][data-paso="1"] [data-candidata]');
  return soloElBoton;
};

export const enPaso = (pagina, paso) => pagina.waitForSelector(`[data-recurrencia][data-paso="${paso}"]`);

export const candidatasDe = (pagina) => pagina.$$eval('[data-recurrencia] [data-cuerpo]:not([hidden]) [data-candidata]', (casillas) => casillas.map((casilla) => casilla.dataset.candidata));
