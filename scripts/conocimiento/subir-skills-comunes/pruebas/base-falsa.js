import fs from 'node:fs';
import { MockAgent, setGlobalDispatcher } from 'undici';
import { deTabla, postgrestFalso } from '../../../../server/shared/pruebas/postgrest-falso.js';

const agente = new MockAgent();
agente.disableNetConnect();
const { url, clave, tablas } = JSON.parse(process.env.SIA_E2E_BASE);
const conClave = (cabeceras) => cabeceras.apikey === clave;
const falsa = postgrestFalso(tablas);
const base = agente.get(url);
for (const [method, respuesta] of [['POST', falsa.insertar], ['DELETE', falsa.borrar]]) {
  base.intercept({ path: deTabla, method, headers: conClave }).reply(respuesta).persist();
  base.intercept({ path: deTabla, method }).reply(401, { message: 'Invalid API key' }).persist();
}
setGlobalDispatcher(agente);
process.on('exit', () => fs.writeFileSync(process.env.SIA_E2E_ESTADO, JSON.stringify(tablas)));
