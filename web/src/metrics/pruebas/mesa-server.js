import { createServer } from 'vite';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = fileURLToPath(new URL('../../../', import.meta.url));
const PAGE = 'src/metrics/pruebas/mesa-metricas.html';

export const startMesa = async () => {
  const vite = await createServer({ configFile: false, root: WEB, base: '/', appType: 'mpa', logLevel: 'silent', clearScreen: false,
    cacheDir: path.join(tmpdir(), `sia-mesa-${process.pid}`), optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false } });
  const server = http.createServer(vite.middlewares);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}/${PAGE}`,
    close: async () => { await vite.close(); await new Promise((resolve) => server.close(resolve)); },
  };
};
