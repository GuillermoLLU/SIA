// Las sesiones del Remedy falso, como las de su API REST: usuario y contraseña
// dan un token (POST /api/jwt/login) que va en cada petición como
// «Authorization: AR-JWT <token>» hasta que caduca o se cierra la sesión.
// users: { login: { password, access: 'write' | 'read' | 'none' } }.
import { randomUUID } from 'node:crypto';
import { remedyError } from './errors.js';

export const ACCESS = ['write', 'read', 'none'];
const HOUR = 60 * 60 * 1000;

// Las personas de usuarios.json: cada una con contraseña y un permiso válido
export const checkUsers = (users) => {
  for (const [login, u] of Object.entries(users || {})) {
    if (typeof u?.password !== 'string' || !ACCESS.includes(u.access)) {
      throw new Error(`usuarios.json: «${login}» necesita password y access (${ACCESS.join(', ')}).`);
    }
  }
  return users;
};

export const createSessions = ({ users, ttlMs = HOUR, now = () => Date.now(), newToken = randomUUID }) => {
  const open = new Map();   // token → { login, until }

  const tokenOf = (authorization) => String(authorization || '').match(/^AR-JWT\s+(\S+)$/)?.[1];

  return {
    login(login, password) {
      if (!Object.hasOwn(users, login) || users[login].password !== password) throw remedyError('AUTH', login);
      const token = newToken();
      open.set(token, { login, until: now() + ttlMs });
      return token;
    },
    // la cabecera Authorization → { login, access }, o el rechazo de Remedy
    who(authorization) {
      const token = tokenOf(authorization);
      const s = token && open.get(token);
      if (!s || s.until <= now()) {
        open.delete(token);
        throw remedyError('AUTH');
      }
      return { login: s.login, access: users[s.login].access };
    },
    logout: (authorization) => { open.delete(tokenOf(authorization)); },
  };
};
