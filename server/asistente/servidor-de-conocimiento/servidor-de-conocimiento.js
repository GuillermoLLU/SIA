import { headerValue } from '../../shared/credentials.js';
import { NOMBRE } from './constantes.js';

export const crearServidorDeConocimiento = ({ execPath, servidor }) => (proyectos, base) => base && {
  [NOMBRE]: {
    command: execPath,
    args: [servidor],
    env: { ELECTRON_RUN_AS_NODE: '1', SIA_ALLOWED_PROJECTS: proyectos.join(','), SIA_SUPABASE_URL: base.url, SIA_SUPABASE_KEY: base.key, SIA_ACCESS_TOKENS: headerValue(base.tokens) },
  },
};
