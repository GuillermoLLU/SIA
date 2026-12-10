import { fichaDe } from '../../../server/shared/ficha-de-skill.js';
import { FICHA } from './constantes.js';

export const subirSkill = async (base, { id, ficheros }) => {
  const ficha = ficheros.find(({ path }) => path === FICHA);
  if (!ficha) throw new Error('sin SKILL.md, omitida');
  await base.from('skills').upsert({ ...fichaDe(id, ficha.content), updated_at: new Date().toISOString() }).throwOnError();
  await base.from('skill_files').delete().eq('skill_id', id).throwOnError();
  await base.from('skill_files').insert(ficheros.map((fichero) => ({ skill_id: id, ...fichero }))).throwOnError();
};
