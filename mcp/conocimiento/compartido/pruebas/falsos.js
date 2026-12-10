import fs from 'node:fs';
import { registerHooks } from 'node:module';
import { Agent, MockAgent } from 'undici';
import { deTabla, postgrestFalso } from '../../../../server/shared/pruebas/postgrest-falso.js';
import { MODELO_FALSO } from './constantes.js';

const { url, clave, tokens, tablas, hallazgos, estado } = JSON.parse(process.env.SIA_E2E_BASE);
const falsa = postgrestFalso(tablas);
const interno = new Agent();
const agente = new MockAgent({ agent: interno });
agente.disableNetConnect();
const despachar = Agent.prototype.dispatch;
Agent.prototype.dispatch = function (opciones, manejador) {
  return this === interno ? despachar.call(this, opciones, manejador) : agente.dispatch(opciones, manejador);
};
Object.defineProperty(Agent.prototype, 'isMockActive', { get: () => true });
const conAcceso = (cabeceras) => cabeceras.apikey === clave && cabeceras['x-sia-tokens'] === tokens;
const anotando = (respuesta) => (opciones) => {
  const dada = respuesta(opciones);
  fs.writeFileSync(estado, JSON.stringify(falsa.tablas));
  return dada;
};
const cuantas = (opciones) => ({ statusCode: 200, data: '', responseOptions: { headers: { 'content-range': `*/${falsa.leer(opciones).data.length}` } } });
const base = agente.get(url);
base.intercept({ path: '/rest/v1/rpc/match_chunks', method: 'POST', headers: conAcceso }).reply(200, ({ body }) => hallazgos[JSON.parse(body).filter_project_id] ?? []).persist();
for (const [method, respuesta] of [['HEAD', cuantas], ['GET', falsa.leer], ['POST', anotando(falsa.insertar)], ['DELETE', anotando(falsa.borrar)]]) {
  base.intercept({ path: deTabla, method, headers: conAcceso }).reply(respuesta).persist();
}
registerHooks({ resolve: (especificador, contexto, siguiente) => (especificador === '@xenova/transformers' ? { url: MODELO_FALSO, shortCircuit: true } : siguiente(especificador, contexto)) });
