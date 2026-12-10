import { createServer } from 'vite';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = fileURLToPath(new URL('../../../', import.meta.url));
const PAGE = 'src/metrics/pruebas/mesa-metricas.html';

export const startMesa = async () => {
  let handle = (req, res) => { res.statusCode = 503; res.end(); };
  const server = http.createServer((req, res) => handle(req, res));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const vite = await createServer({ configFile: false, root: WEB, base: '/', appType: 'mpa', logLevel: 'silent', clearScreen: false,
    cacheDir: path.join(tmpdir(), `sia-mesa-${process.pid}`), optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, watch: null, hmr: { server, clientPort: port } } });
  handle = vite.middlewares;
  return {
    url: `http://127.0.0.1:${port}/${PAGE}`,
    close: async () => { await vite.close(); await new Promise((resolve) => server.close(resolve)); },
  };
};
