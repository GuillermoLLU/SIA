// El entorno falso: levanta a la vez el Remedy falso y el Jira falso en esta máquina (solo 127.0.0.1),
// para probar SIA sin el Remedy ni el Jira de verdad.
//   npm run entorno-falso                          lo guardado (Remedy: las de prueba la primera vez)
//   npm run entorno-falso -- --csv consulta.csv    Remedy de nuevo con las de una foto
//   npm run entorno-falso -- --demo                Remedy de nuevo con las de prueba
//   npm run entorno-falso -- --antecedentes        añadir antecedentes de ejemplo al Remedy
//   npm run entorno-falso -- --copiar-jira         copiar del Jira real (con la VPN y el token de SIA) los
//                                                  tickets del número de proveedor de las incidencias
//   npm run entorno-falso -- --cambios             qué ha cambiado en Remedy desde que se cargó (sin arrancarlo)
// Otras opciones: --port (Remedy, 8008), --jira-port (8009), --dir (~/.sia/entorno-falso, con remedy/ y
// jira/), --group (AYS SOPORTE), --config (~/.sia/config.json, de donde sale el Jira real).
// Lo que guardaba el Remedy falso en ~/.sia/remedy-falso pasa la primera vez a <dir>/remedy.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { startRemedy, remedyChanges, loadRemedy } from './remedy/start.js';
import { startJira, copyFromReal } from './jira/start.js';

const home = os.homedir();
const { values: opts } = parseArgs({
  options: {
    port: { type: 'string', default: '8008' },
    'jira-port': { type: 'string', default: '8009' },
    dir: { type: 'string', default: path.join(home, '.sia', 'entorno-falso') },
    config: { type: 'string', default: path.join(home, '.sia', 'config.json') },
    csv: { type: 'string' },
    demo: { type: 'boolean', default: false },
    group: { type: 'string' },
    cambios: { type: 'boolean', default: false },
    antecedentes: { type: 'boolean', default: false },
    'copiar-jira': { type: 'boolean', default: false },
  },
});
const dirs = { remedy: path.join(opts.dir, 'remedy'), jira: path.join(opts.dir, 'jira') };

// lo del Remedy falso de antes (~/.sia/remedy-falso), al sitio nuevo, una vez
const old = path.join(home, '.sia', 'remedy-falso');
if (!fs.existsSync(path.join(dirs.remedy, 'datos.json')) && fs.existsSync(path.join(old, 'datos.json'))) {
  fs.mkdirSync(dirs.remedy, { recursive: true });
  for (const f of ['datos.json', 'original.json', 'usuarios.json']) if (fs.existsSync(path.join(old, f))) fs.copyFileSync(path.join(old, f), path.join(dirs.remedy, f));
  console.log(`[entorno-falso] los datos del Remedy falso pasan de ${old} a ${dirs.remedy}`);
}

if (opts.cambios) {
  console.log(remedyChanges(dirs.remedy));
  process.exit(0);
}
const remedyOpts = { dir: dirs.remedy, csv: opts.csv, demo: opts.demo, group: opts.group, antecedentes: opts.antecedentes };
try {
  if (opts['copiar-jira']) {
    const { data } = await loadRemedy(remedyOpts);
    let jira;
    try { jira = JSON.parse(fs.readFileSync(opts.config, 'utf8')).jira; } catch { /* sin config */ }
    await copyFromReal({ dir: dirs.jira, incidents: data.incidents, jira });
    Object.assign(remedyOpts, { csv: undefined, demo: false, antecedentes: false });   // ya cargado
  }
  await startRemedy({ ...remedyOpts, port: opts.port });
  await startJira({ dir: dirs.jira, port: opts['jira-port'] });
  console.log(`[entorno-falso] en SIA: Remedy http://127.0.0.1:${opts.port} (usuario escritura) · Jira http://127.0.0.1:${opts['jira-port']} (token escritura)`);
} catch (e) {
  console.error(`[entorno-falso] ${e.code === 'EADDRINUSE' ? `el puerto ${e.port} ya está en uso: ¿ya está levantado?` : e.message}`);
  process.exit(1);
}
