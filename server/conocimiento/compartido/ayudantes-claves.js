import { createClient } from '@supabase/supabase-js';
import { siaHeaders } from './cabeceras.js';

export const tablaDeClaves = (conexion) => createClient(conexion.url, conexion.key, { global: { headers: siaHeaders(undefined, conexion.powerKey) } }).from('power_keys');

export const comprobarClaves = (error) => {
  if (error) throw new Error(`La base no deja gestionar claves de poder (${error.message}): la instancia tiene que tener la clave del dueño.`);
};
