import fs from 'node:fs';
import path from 'node:path';
import { FOTO, NOTA, TEXTO } from './constantes-e2e.js';

export const ponerFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

const escribirYSeguir = async (pagina, campo, texto) => {
  await pagina.fill(`[data-ed="${campo}"]`, texto);
  await pagina.click('[data-step-next]');
};

export const resolverLaAbierta = async (pagina) => {
  await pagina.click('[data-act="resolve"]');
  await pagina.waitForSelector('[data-act-form="resolve"] [data-ed="note"]');
  await escribirYSeguir(pagina, 'note', NOTA);
  for (const campo of ['what', 'how', 'prevent']) await escribirYSeguir(pagina, campo, TEXTO);
  await pagina.click('[data-generate]');
  await pagina.click('[data-cat-search]');
  await pagina.click('[data-pick-opt="usuarios"]');
  await pagina.click('[data-generate]');
  await pagina.waitForSelector('[data-confirm-send]:not([hidden])', { timeout: 15_000 });
  await pagina.click('[data-confirm-send]');
};
