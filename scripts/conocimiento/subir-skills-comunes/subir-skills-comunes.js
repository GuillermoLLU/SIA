import { createClient } from '@supabase/supabase-js';
import { skillsDe } from './ayudantes-ficheros.js';
import { conexionDe } from './conexion.js';
import { SKILLS_COMUNES } from './constantes.js';
import { elegidas } from './elegidas.js';
import { subirSkill } from './subir.js';

const fallo = (mensaje) => {
  console.error(`✗ ${mensaje}`);
  process.exitCode = 1;
};

try {
  const { url, clave } = conexionDe(process.env);
  const skills = elegidas(process.argv.slice(2), skillsDe(SKILLS_COMUNES));
  const base = createClient(url, clave);
  for (const skill of skills) {
    await subirSkill(base, skill).then(
      () => console.log(`✓ ${skill.id} publicada (${skill.ficheros.length} ficheros)`),
      (error) => fallo(`${skill.id}: ${error.message}`),
    );
  }
} catch (error) {
  fallo(error.message);
}
