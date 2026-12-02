import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { abrirSia } from '../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../ui/pruebas/ayudantes-marcas.js';
import { BASE, FOTO, QUIEN_RESUELVE } from './constantes.js';
import { ADELANTE, ESPERA, LANZADO, RECIBIDO } from './constantes-copilot.js';

const ponerCopilot = (carpeta) => {
  fs.mkdirSync(carpeta);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(new URL('./copilot-falso.js', import.meta.url).href)});\n`, { mode: 0o755 });
};

const ponerFoto = (carpeta) => {
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
};

const recibidos = (fichero) => (fs.existsSync(fichero) ? fs.readFileSync(fichero, 'utf8').trim().split('\n').map((linea) => JSON.parse(linea)) : []);

export const abrirIssue = async (pagina) => {
  await pagina.click('[data-id="INC1"]');
};

export const iniciar = async (t) => {
  const sitio = {};
  const entorno = (casa) => {
    sitio.casa = casa;
    ponerCopilot(path.join(casa, 'bin'));
    ponerFoto(path.join(casa, 'workspace', 'issues'));
    return { PATH: `${path.join(casa, 'bin')}${path.delimiter}${process.env.PATH}` };
  };
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_RESUELVE, base: BASE, entorno });
  await abrirIssue(pagina);
  await pagina.click('[data-assist]');
  await t.waitFor(() => assert.ok(fs.existsSync(path.join(sitio.casa, LANZADO))), ESPERA);
  return {
    pagina,
    errores,
    arrancar: () => fs.writeFileSync(path.join(sitio.casa, ADELANTE), ''),
    hastaRecibir: (esperados) => t.waitFor(() => assert.deepEqual(recibidos(path.join(sitio.casa, RECIBIDO)), esperados), ESPERA),
  };
};

export const escribir = async (pagina, texto) => {
  await pagina.fill(conMarca('caja-del-chat'), texto);
  await pagina.press(conMarca('caja-del-chat'), 'Enter');
};

export const cerrarDialogo = async (pagina) => {
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  await pagina.keyboard.press('Escape');
  await pagina.locator(conMarca('dialogo')).waitFor({ state: 'hidden' });
};

export const enOtraPestana = async (pagina) => {
  const otra = await pagina.context().newPage();
  await otra.goto(pagina.url());
  await abrirIssue(otra);
  return otra;
};
