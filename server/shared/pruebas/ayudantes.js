import http from 'node:http';
import net from 'node:net';

export const callado = { log: () => {}, warn: () => {} };

const escuchar = (servidor) => new Promise((listo) => servidor.listen(0, '127.0.0.1', () => listo(servidor.address().port)));

export const siaFalso = async (t, ping) => {
  const servidor = http.createServer((req, res) => res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(ping)));
  const puerto = await escuchar(servidor);
  t.after(() => new Promise((listo) => servidor.close(listo)));
  return puerto;
};

export const puertoLibre = async () => {
  const sonda = net.createServer();
  const puerto = await escuchar(sonda);
  await new Promise((listo) => sonda.close(listo));
  return puerto;
};
