import { createRequire } from 'node:module';
import { Agent, setGlobalDispatcher } from 'undici';
import { baseFalsa, desviarAgentes, morirConElPadre, vpnDentro } from './ayudantes-falso.js';
import { DEL_BRIDGE } from './constantes.js';

morirConElPadre();
vpnDentro();
const interno = new Agent();
const agente = baseFalsa(process.env.SIA_PLATFORM_URL, JSON.parse(process.env.SIA_REVISION_CUENTAS), interno);
desviarAgentes(agente, interno, createRequire(DEL_BRIDGE)('undici').Agent);
setGlobalDispatcher(agente);
