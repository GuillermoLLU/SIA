import { fichaDe } from '../../../server/shared/ficha-de-skill.js';
import { CABECERA_DE_SKILLS, CLAVE_DE_DUENO, ETIQUETA, FICHA, USO } from './constantes.js';

const literal = (texto) => {
  if (`${texto}${ETIQUETA}`.indexOf(ETIQUETA) !== texto.length) throw new Error(`una skill común contiene «${ETIQUETA}» y no se puede incrustar en el SQL`);
  return `${ETIQUETA}${texto}${ETIQUETA}`;
};

const sqlDeSkill = ({ id, ficheros }) => {
  const ficha = ficheros.find(({ path }) => path === FICHA);
  if (!ficha) return [];
  const { label, description, category, version, enabled } = fichaDe(id, ficha.content);
  return [
    '',
    'insert into public.skills (id, label, description, category, version, enabled, scope, updated_at)',
    `values (${literal(id)}, ${literal(label)}, ${literal(description)}, ${literal(category)}, ${literal(version)}, ${enabled}, null, now())`,
    'on conflict (id) do update set label = excluded.label, description = excluded.description, category = excluded.category, version = excluded.version, enabled = excluded.enabled, scope = null, updated_at = now();',
    `delete from public.skill_files where skill_id = ${literal(id)};`,
    'insert into public.skill_files (skill_id, path, content) values',
    `${ficheros.map(({ path, content }) => `  (${literal(id)}, ${literal(path)}, ${literal(content)})`).join(',\n')};`,
  ];
};

export const sqlDeSkills = (skills) => `${[...CABECERA_DE_SKILLS, ...skills.flatMap(sqlDeSkill)].join('\n')}\n`;

export const claveDe = (argumentos) => {
  const clave = argumentos.join(' ');
  if (!clave.trim()) throw new Error(`falta la clave de dueño. Uso: ${USO}`);
  if (!CLAVE_DE_DUENO.test(clave)) throw new Error('la clave de dueño no vale: de 1 a 1000 letras, números o símbolos, sin espacios, tildes, comas, comillas simples ni «$»');
  return clave;
};
