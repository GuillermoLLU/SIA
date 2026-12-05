import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirConCopilot } from '../../../ui/pruebas/ayudantes-e2e-copilot.js';
import { enOtraPestana } from '../../compartido/pruebas/ayudantes-e2e.js';
import { BASE, FOTO, QUIEN_RESUELVE } from './constantes.js';

const ponerFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const abrirIssue = (pagina) => pagina.click('[data-id="INC1"]');

export const abrir = async (t, respuestas) => {
  const issue = await abrirConCopilot(t, { usuario: QUIEN_RESUELVE, base: BASE, respuestas, entorno: ponerFoto });
  await abrirIssue(issue.pagina);
  return issue;
};

export const iniciar = async (t, respuestas) => {
  const issue = await abrir(t, respuestas);
  await issue.pagina.click(conMarca('iniciar-resolucion'));
  await issue.hasta(() => assert.equal(issue.lanzados().length, 1));
  return issue;
};

export const issueEnOtraPestana = async (pagina) => {
  const otra = await enOtraPestana(pagina);
  await abrirIssue(otra);
  return otra;
};
