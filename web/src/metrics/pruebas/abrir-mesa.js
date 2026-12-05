import { startMesa } from './mesa-server.js';

const mesa = await startMesa();
console.log(`Mesa de Métricas: ${mesa.url}`);
const stop = () => mesa.close().then(() => process.exit(0));
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
