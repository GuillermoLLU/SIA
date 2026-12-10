// Arranca el Remedy falso (solo 127.0.0.1) con lo guardado en dir, o empezando de nuevo con las
// incidencias de un CSV de la consulta (csv) o con las de prueba (demo). antecedentes: añade
// resueltas y cerradas de ejemplo (background-samples.js). Devuelve { data, server }.
import http from 'node:http';
import { createFiles } from './files.js';
import { createSeed, seedOf } from './seed.js';
import { DEMO_ROWS } from './demo.js';
import { createRemedy, withReasonLabels } from './remedy.js';
import { createSessions } from './sessions.js';
import { createHandler } from './http.js';
import { diffData, report } from './changes.js';
import { addBackgroundSamples } from './background-samples.js';

// qué ha cambiado desde que se cargó (sin arrancarlo)
export const remedyChanges = (dir) => {
  const files = createFiles(dir);
  const [original, now] = [files.readOriginal(), files.readData()];
  return original && now ? report(diffData(original, now)) : `[remedy-falso] sin original.json en ${dir}: vuelve a cargar con --csv o --demo.`;
};

// los datos con los que arranca: lo guardado o empezar de nuevo (también como original, para --cambios)
export const loadRemedy = async ({ dir, csv, demo, group, antecedentes }) => {
  const files = createFiles(dir);
  const fromCsv = async () => {
    const seed = createSeed({ group });
    await files.readCsv(csv, seed.add);
    return seed.build();
  };
  const saved = !csv && !demo && files.readData();
  const data = saved || (csv ? await fromCsv() : seedOf(DEMO_ROWS));
  if (!saved) files.writeOriginal(data);
  // lo guardado antes, con los motivos como código: como los guarda Remedy (también en el original, para --cambios)
  const relabeled = saved ? withReasonLabels(data) : 0;
  if (relabeled) {
    const original = files.readOriginal();
    if (original) { withReasonLabels(original); files.writeOriginal(original); }
    console.log(`[remedy-falso] ${relabeled} motivos de estado, como los guarda Remedy («Third Party Vendor Action Reqd»)`);
  }
  // los antecedentes de ejemplo: también en el original, para que --cambios no los cuente como cambios de SIA
  if (antecedentes) {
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
  return { data, files };
};

export const startRemedy = async ({ dir, port, ...opts }) => {
  const { data, files } = await loadRemedy({ dir, ...opts });
  const users = files.readUsers();
  const handler = createHandler({ remedy: createRemedy(data), sessions: createSessions({ users }), save: () => files.writeData(data) });
  const server = http.createServer(handler);
  await new Promise((ok, ko) => server.once('error', ko).listen(Number(port), '127.0.0.1', ok));
  console.log(`[remedy-falso] http://127.0.0.1:${port} · ${data.incidents.length} incidencias · datos en ${dir}`);
  console.log(`[remedy-falso] personas: ${Object.entries(users).map(([u, { access }]) => `${u} (${access})`).join(', ')}`);
  return { data, server };
};
