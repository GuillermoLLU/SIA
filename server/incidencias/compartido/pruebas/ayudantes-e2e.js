import fs from 'node:fs';
import path from 'node:path';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { ANA, LLAMADAS, PLATAFORMA_FALSA, TOMADA } from './constantes.js';

const ponerEnLaCasa = (casa, nombre, contenido) => {
  fs.mkdirSync(path.join(casa, 'workspace', 'issues'), { recursive: true });
  fs.writeFileSync(path.join(casa, 'workspace', 'issues', nombre), JSON.stringify(contenido));
};

const llamadasEn = (casa) => {
  const fichero = path.join(casa, LLAMADAS);
  return fs.existsSync(fichero) ? JSON.parse(fs.readFileSync(fichero, 'utf8')) : [];
};

export const abrirConIncidencias = async (t, { usuario = ANA, issues = [], plataforma = {}, jira = {}, reglas, entorno = () => ({}) } = {}) => {
  const casa = {};
  const bridge = await abrirBridge(t, usuario, {
    reglas,
    entorno: (carpeta) => {
      casa.carpeta = carpeta;
      ponerEnLaCasa(carpeta, 'foto.json', { taken: TOMADA, issues });
      ponerEnLaCasa(carpeta, 'jira-prueba.json', jira);
      return { NODE_OPTIONS: `--import=${PLATAFORMA_FALSA}`, SIA_E2E_INCIDENCIAS: JSON.stringify(plataforma), ...entorno(carpeta) };
    },
  });
  const api = `http://127.0.0.1:${Number(new URL(bridge.socket).port) + 1}/api`;
  return { ...bridge, api, casa: () => casa.carpeta, llamadas: () => llamadasEn(casa.carpeta) };
};
