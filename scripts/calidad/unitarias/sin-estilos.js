import { registerHooks } from 'node:module';

registerHooks({ load: (url, contexto, siguiente) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : siguiente(url, contexto)) });
