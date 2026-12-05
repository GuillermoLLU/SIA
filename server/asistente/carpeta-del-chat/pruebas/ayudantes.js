import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes-carpetas.js';
import { crearCarpetaDelChat } from '../carpeta-del-chat.js';

export const conWorkspace = (t) => {
  const raiz = carpetaTemporal(t);
  const plantillas = path.join(raiz, 'plantillas');
  fs.mkdirSync(path.join(plantillas, 'auto'), { recursive: true });
  fs.writeFileSync(path.join(plantillas, 'auto', 'AGENTS.md'), 'modo auto con viejo');
  const rinconDe = (base) => path.join(raiz, base ? base.id : 'sin-base');
  const skillsDe = (base) => path.join(rinconDe(base), 'skills');
  return {
    raiz,
    skillsDe,
    carpetaDelChat: crearCarpetaDelChat({ rinconDe, skillsDe, plantillas, renombrar: (texto) => texto.replace('viejo', 'nuevo') }),
  };
};

export const instrucciones = (carpeta) => path.join(carpeta, 'AGENTS.md');

export const enlace = (carpeta) => path.join(carpeta, 'skills');
