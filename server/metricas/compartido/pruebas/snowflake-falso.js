import { registerHooks } from 'node:module';
import { CONECTOR_FALSO, DNS_FALSO } from './constantes-e2e.js';

registerHooks({
  resolve(especificador, contexto, siguiente) {
    if (especificador === 'snowflake-sdk') return { url: CONECTOR_FALSO, shortCircuit: true };
    if (especificador === 'node:dns/promises' && contexto.parentURL?.endsWith('/server/index.js')) return { url: DNS_FALSO, shortCircuit: true };
    return siguiente(especificador, contexto);
  },
});
