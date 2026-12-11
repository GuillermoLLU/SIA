import { cleanJira, cleanRemedy, cleanSandbox, cleanSnowflake } from '../../shared/personal-config.js';
import { MAXIMO_DE_CLAVES, MAXIMO_DEL_ID, MAXIMO_DEL_NOMBRE } from './constantes.js';

const clave = (k, i) => ({ id: String(k.id || `gh${i + 1}`).slice(0, MAXIMO_DEL_ID), name: String(k.name || '').trim().slice(0, MAXIMO_DEL_NOMBRE) || `Clave ${i + 1}`, token: k.token.trim() });

export const cleanGithub = (g) => {
  const keys = (Array.isArray(g?.keys) ? g.keys : []).filter((k) => k && typeof k.token === 'string' && k.token.trim()).slice(0, MAXIMO_DE_CLAVES).map(clave);
  return { keys, activeId: keys.some((k) => k.id === g.activeId) ? g.activeId : null };
};

export const cambiosDe = (cuerpo, snowflakeGuardado) => {
  const cambios = {};
  if (cuerpo.jira !== undefined) cambios.jira = cleanJira(cuerpo.jira);
  if (cuerpo.remedy !== undefined) cambios.remedy = cleanRemedy(cuerpo.remedy);
  if (cuerpo.sandbox !== undefined) cambios.sandbox = cleanSandbox(cuerpo.sandbox);
  if (cuerpo.github !== undefined) cambios.github = cleanGithub(cuerpo.github);
  if (cuerpo.snowflake !== undefined) cambios.snowflake = cleanSnowflake({ user: cuerpo.snowflake?.user, role: snowflakeGuardado?.role, warehouse: snowflakeGuardado?.warehouse });
  return cambios;
};

// si lo que llega enciende o apaga el sandbox (frente a lo guardado)
export const cambiaElSandbox = (cambios, guardado) => cambios.sandbox !== undefined && cambios.sandbox.on !== cleanSandbox(guardado).on;
