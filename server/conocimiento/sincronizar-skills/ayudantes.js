import fs from 'node:fs';
import path from 'node:path';
import { resultado } from '../compartido/resultado.js';
import { ficherosVisibles, idsVisibles } from './ayudantes-visibles.js';

const guardar = (carpeta, ficheros, renombrar) => {
  fs.rmSync(carpeta, { recursive: true, force: true });
  for (const { destino, contenido } of ficheros) {
    const fichero = path.join(carpeta, destino);
    fs.mkdirSync(path.dirname(fichero), { recursive: true });
    fs.writeFileSync(fichero, renombrar(contenido));
  }
};

export const bajar = async ({ clientePara, necesitaEsquema, leerTodo, renombrar, carpetaDe }, base) => {
  if (await necesitaEsquema(base)) return console.warn(`[sia] «${base.name}» necesita el SQL del esquema nuevo: no se usa hasta entonces`);
  const db = clientePara(base);
  const publicadas = await resultado(db.from('skills').select('id, scope').eq('enabled', true));
  if (!publicadas.length) return console.warn(`[sia] sync ${base.name}: 0 skills en la base — conservo la copia local`);
  const guardados = await resultado(leerTodo(() => db.from('skill_files').select('skill_id, path, content').order('skill_id').order('path')));
  const visibles = idsVisibles(publicadas, base.tokens);
  const ficheros = ficherosVisibles(guardados, visibles);
  guardar(carpetaDe(base), ficheros, renombrar);
  return console.log(`[sia] skills de «${base.name}» sincronizadas: ${visibles.size} skills, ${ficheros.length} ficheros`);
};
