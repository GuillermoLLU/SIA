import http from 'node:http';
import { crearAutenticacion } from '../autenticacion.js';
import { crearCandado } from '../candado.js';
import { ADMIN, CLAVE, QUIEN } from './constantes.js';

export const configFalsa = (inicial = {}) => {
  let actual = structuredClone(inicial);
  let escrituras = 0;
  return {
    read: () => structuredClone(actual),
    patch: (cambios) => {
      escrituras += 1;
      actual = structuredClone({ ...actual, ...cambios });
    },
    actual: () => structuredClone(actual),
    escrituras: () => escrituras,
  };
};

export const candadoConPin = (pin, { echado = false } = {}) => {
  const config = configFalsa();
  const candado = crearCandado(config);
  candado.ponerPin(pin);
  candado.echar(echado);
  return { candado, config };
};

export const servir = async (t, ruta) => {
  const servidor = http.createServer(ruta);
  await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
  t.after(() => new Promise((cerrado) => servidor.close(cerrado)));
  return `http://127.0.0.1:${servidor.address().port}`;
};

export const pedir = async (url, metodo, cuerpo, cabeceras = {}) => {
  const respuesta = await fetch(url, { method: metodo, headers: cabeceras, ...(cuerpo === undefined ? {} : { body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) }) });
  return { status: respuesta.status, body: await respuesta.json() };
};

export const conSesion = async () => ({ user: { id: 'u1' } });

export const sinSesion = async () => null;

export const baseCaida = async () => { throw Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 }); };

export const plataformaFalsa = () => {
  const plataforma = {
    llamadas: [],
    activa: true,
    caida: false,
    vida: 3_600_000,
    async signIn(email, password) {
      plataforma.llamadas.push('signIn');
      if (plataforma.caida) throw Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 });
      if (email !== ADMIN.email || password !== CLAVE) throw Object.assign(new Error('Email o contraseña incorrectos.'), { status: 400 });
      return { accessToken: 'at1', refreshToken: 'r1', expiresAt: Date.now() + plataforma.vida };
    },
    async refresh() {
      plataforma.llamadas.push('refresh');
      if (plataforma.caida) throw Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 });
      await new Promise((listo) => setImmediate(listo));
      const n = plataforma.llamadas.filter((llamada) => llamada === 'refresh').length + 1;
      return { accessToken: `at${n}`, refreshToken: `r${n}`, expiresAt: Date.now() + 3_600_000 };
    },
    async rpc(jwt, funcion) {
      plataforma.llamadas.push(funcion);
      if (plataforma.caida) throw Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 });
      if (!plataforma.activa) throw Object.assign(new Error('Sesión no válida o cuenta desactivada.'), { status: 403 });
      return funcion === 'platform_whoami' ? ADMIN : {};
    },
    async signOut() {
      plataforma.llamadas.push('signOut');
      if (plataforma.caida) throw Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 });
    },
    async updateOwnPassword(jwt, contrasena) {
      plataforma.llamadas.push(['updateOwnPassword', jwt, contrasena]);
    },
  };
  return plataforma;
};

export const autenticacionCon = (t, inicial = {}) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const config = configFalsa(inicial);
  const plataforma = plataformaFalsa();
  return { autenticacion: crearAutenticacion({ platform: plataforma, readConfig: config.read, writeConfig: (nueva) => config.patch(nueva) }), plataforma, config };
};

export const conToken = (token) => ({ 'X-SIA-Auth': token });

export const servirConSesion = (t, ruta) => servir(t, (req, res) => ruta(req, res, new URL(req.url, 'http://localhost').pathname.split('/').filter(Boolean), QUIEN));

export const baseFalsa = (respuestas = {}) => {
  const llamadas = [];
  const rpc = async (jwt, funcion, argumentos) => {
    llamadas.push([jwt, funcion, argumentos]);
    const respuesta = respuestas[funcion];
    if (respuesta instanceof Error) throw respuesta;
    return respuesta;
  };
  return { rpc, users: (jwt, cuerpo) => rpc(jwt, `sia-users ${cuerpo.action}`, cuerpo), llamadas };
};

export const caidaDeLaBase = () => Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 });
