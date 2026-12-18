import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COPILOT_FALSO, FOTO } from './constantes.js';

export const ponerFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const conCopilotFalso = (casa) => {
  const carpeta = path.join(casa, 'copilot-falso');
  const guion = fileURLToPath(COPILOT_FALSO);
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'copilot.cmd'), `@"${process.execPath}" "${guion}" %*\r\n`);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!/bin/sh\nexec "${process.execPath}" "${guion}" "$@"\n`, { mode: 0o755 });
  return { PATH: `${carpeta}${path.delimiter}${process.env.PATH}` };
};

export const abrirResolver = async (pagina) => {
  await pagina.click('[data-id="INC1"]');
  await pagina.click('[data-act="resolve"]');
  await pagina.waitForSelector('[data-act-form="resolve"] [data-ed="note"]');
};

export const escribirYSeguir = async (pagina, campo, texto) => {
  await pagina.fill(`[data-ed="${campo}"]`, texto);
  await pagina.click('[data-step-next]');
};

export const contar = (pagina, metodo, ruta) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => { if (peticion.method() === metodo && peticion.url().endsWith(ruta)) cuerpos.push(peticion.postDataJSON()); });
  return cuerpos;
};

export const borradorCuando = async (pedir, condicion) => {
  for (let vuelta = 0; vuelta < 50; vuelta += 1) {
    const { draft } = await pedir('/issues/INC1/resolve');
    if (condicion(draft)) return draft;
    await new Promise((listo) => { setTimeout(listo, 100); });
  }
  return null;
};
