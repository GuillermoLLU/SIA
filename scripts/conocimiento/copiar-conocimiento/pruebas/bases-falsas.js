import fs from 'node:fs';
import { MockAgent, setGlobalDispatcher } from 'undici';
import { deTabla, postgrestFalso } from '../../../../server/shared/pruebas/postgrest-falso.js';

const agente = new MockAgent();
agente.disableNetConnect();
const bases = JSON.parse(process.env.SIA_E2E_BASES);
for (const { url, clave, tablas } of Object.values(bases)) {
  const conClave = (cabeceras) => cabeceras.apikey === clave;
  const falsa = postgrestFalso(tablas);
  const cuantas = () => ({ statusCode: 200, data: '', responseOptions: { headers: { 'content-range': `*/${(tablas.projects ?? []).length}` } } });
  const base = agente.get(url);
  for (const [method, respuesta] of [['HEAD', cuantas], ['GET', falsa.leer], ['POST', falsa.insertar]]) {
    base.intercept({ path: deTabla, method, headers: conClave }).reply(respuesta).persist();
    base.intercept({ path: deTabla, method }).reply(401, { message: 'Invalid API key' }).persist();
  }
}
setGlobalDispatcher(agente);
process.on('exit', () => fs.writeFileSync(process.env.SIA_E2E_ESTADO, JSON.stringify(bases.destino.tablas)));
