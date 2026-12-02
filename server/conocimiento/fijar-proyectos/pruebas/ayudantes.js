import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from 'undici';
import { ACCESO } from '../../compartido/pruebas/constantes.js';
import { DUENO } from './constantes.js';

const conLaClaveDelDueno = (cabeceras) => cabeceras['x-sia-power'] === ACCESO.power_key && cabeceras.apikey === ACCESO.publishable_key && !('x-sia-tokens' in cabeceras);

const deGrupos = (ruta) => ruta.startsWith('/rest/v1/access_groups');

export const baseDeProyectosFalsa = (t, { estado = [200, DUENO], grupos = [200, []] } = {}) => {
  const anterior = getGlobalDispatcher();
  const agente = new MockAgent();
  agente.disableNetConnect();
  setGlobalDispatcher(agente);
  t.after(() => setGlobalDispatcher(anterior));
  const base = agente.get(ACCESO.url);
  base.intercept({ path: '/rest/v1/rpc/sia_status', method: 'POST', headers: conLaClaveDelDueno }).reply(...estado).persist();
  base.intercept({ path: deGrupos, method: 'GET', headers: conLaClaveDelDueno }).reply(...grupos).persist();
};

export const conocimientoDe = async (pedir, token, id) => (await pedir('/users', { token })).body.users.find((persona) => persona.id === id).knowledge;
