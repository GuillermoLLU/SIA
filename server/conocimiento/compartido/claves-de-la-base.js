import { randomUUID } from 'node:crypto';
import { comprobarClaves, tablaDeClaves } from './ayudantes-claves.js';

export const crearClave = async (conexion, { name, perms }) => {
  const key = randomUUID();
  const { error } = await tablaDeClaves(conexion).insert({ key, name, owner: false, perms });
  comprobarClaves(error);
  return key;
};

export const cambiarClave = async (conexion, key, { name, perms }) => {
  const { data, error } = await tablaDeClaves(conexion).update({ name, perms }).eq('key', key).select();
  comprobarClaves(error);
  return data.length > 0;
};

export const quitarClave = async (conexion, key) => {
  const { error } = await tablaDeClaves(conexion).delete().eq('key', key);
  comprobarClaves(error);
};
