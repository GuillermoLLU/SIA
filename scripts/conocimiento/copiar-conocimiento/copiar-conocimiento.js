import { createClient } from '@supabase/supabase-js';
import { conexionesDe } from './conexiones.js';
import { copiar } from './copiar.js';
import { opcionesDe } from './opciones.js';

try {
  const opciones = opcionesDe(process.argv.slice(2));
  const { origen, destino } = conexionesDe(process.env);
  for await (const linea of copiar({ origen: createClient(origen.url, origen.clave), destino: createClient(destino.url, destino.clave), opciones })) console.log(linea);
  console.log('✓ conocimiento copiado');
} catch (error) {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
}
