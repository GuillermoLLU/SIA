import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './mutantes-constantes.mjs';
import { ficheros, run } from './mutantes-helpers.mjs';

let survived = 0, total = 0;
for (const file of ficheros()) {
  const dir = path.dirname(file);
  for (const m of (await import(pathToFileURL(file).href)).default) {
    const target = path.resolve(dir, m.file), tests = m.tests.map((t) => path.resolve(dir, t));
    const hits = readFileSync(target, 'utf8').split(m.find).length - 1;
    if (hits !== 1) throw new Error(`${path.relative(ROOT, file)}: «${m.find}» aparece ${hits} veces en ${m.file}`);
    if (run(tests, { url: '', find: '', replace: '' }).status !== 0) throw new Error(`${m.tests.join(', ')}: no pasan sin mutar`);
    const r = run(tests, { url: pathToFileURL(target).href, find: m.find, replace: m.replace });
    total++;
    const alive = r.status === 0;
    if (alive) survived++;
    console.log(`${alive ? 'SOBREVIVE' : 'cazado   '}  ${path.relative(ROOT, target)}: «${m.find}» → «${m.replace}»`);
  }
}
console.log(`\n${total - survived} de ${total} mutantes cazados.`);
process.exit(survived || !total ? 1 : 0);
