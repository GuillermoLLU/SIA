// Arranca el Remedy falso en esta máquina (solo 127.0.0.1): monta las piezas.
//   npm run remedy-falso                         lo guardado, o las de prueba la primera vez
//   npm run remedy-falso -- --csv consulta.csv   empezar de nuevo con las de una foto
//   npm run remedy-falso -- --demo               empezar de nuevo con las de prueba
//   npm run remedy-falso -- --cambios            qué ha cambiado desde que se cargó (sin arrancarlo)
//   npm run remedy-falso -- --antecedentes       añadir antecedentes de ejemplo (resueltas y cerradas) a lo guardado
// Otras opciones: --port (8008), --dir (~/.sia/remedy-falso), --group (AYS SOPORTE).
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { createFiles } from './files.js';
import { createSeed, seedOf } from './seed.js';
import { DEMO_ROWS } from './demo.js';
import { createRemedy } from './remedy.js';
import { createSessions } from './sessions.js';
import { createHandler } from './http.js';
import { diffData, report } from './changes.js';
import { addBackgroundSamples } from './background-samples.js';

const { values: opts } = parseArgs({
  options: {
    port: { type: 'string', default: '8008' },
    dir: { type: 'string', default: path.join(os.homedir(), '.sia', 'remedy-falso') },
    csv: { type: 'string' },
    demo: { type: 'boolean', default: false },
    group: { type: 'string' },
    cambios: { type: 'boolean', default: false },
    antecedentes: { type: 'boolean', default: false },
  },
});

const files = createFiles(opts.dir);
if (opts.cambios) {
  const [original, now] = [files.readOriginal(), files.readData()];
  console.log(original && now ? report(diffData(original, now)) : `[remedy-falso] sin original.json en ${opts.dir}: vuelve a cargar con --csv o --demo.`);
  process.exit(0);
}
const fromCsv = async () => {
  const seed = createSeed({ group: opts.group });
  await files.readCsv(opts.csv, seed.add);
  return seed.build();
};
// lo guardado, o empezar de nuevo: entonces se guarda también como original, para --cambios
const saved = !opts.csv && !opts.demo && files.readData();
const data = saved || (opts.csv ? await fromCsv() : seedOf(DEMO_ROWS));
if (!saved) files.writeOriginal(data);
// los antecedentes de ejemplo: también en el original, para que --cambios no los cuente como cambios de SIA
if (opts.antecedentes) {
  const before = { incidents: data.incidents.length, worklogs: data.worklogs.length, associations: data.associations?.length ?? 0 };
  const added = addBackgroundSamples(data);
  const original = files.readOriginal();
  if (added.length && original) {
    for (const key of ['incidents', 'worklogs', 'associations']) original[key] = [...(original[key] || []), ...structuredClone(data[key].slice(before[key]))];
    original.backgroundSamples = true;
    files.writeOriginal(original);
  }
  console.log(added.length ? `[remedy-falso] ${added.length} antecedentes de ejemplo: ${added.map((a) => `${a.number} (de ${a.source})`).join(', ')}`
    : '[remedy-falso] los antecedentes de ejemplo ya estaban (o no hay abiertas de las que sacarlos)');
}
files.writeData(data);

const users = files.readUsers();
const handler = createHandler({ remedy: createRemedy(data), sessions: createSessions({ users }), save: () => files.writeData(data) });
http.createServer(handler).listen(Number(opts.port), '127.0.0.1', () => {
  console.log(`[remedy-falso] http://127.0.0.1:${opts.port} · ${data.incidents.length} incidencias · datos en ${opts.dir}`);
  console.log(`[remedy-falso] personas: ${Object.entries(users).map(([u, { access }]) => `${u} (${access})`).join(', ')}`);
});
