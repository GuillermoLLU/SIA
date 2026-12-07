import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes.js';

export const jiraDePrueba = (t, estados) => {
  const fichero = path.join(carpetaTemporal(t), 'jira-prueba.json');
  fs.writeFileSync(fichero, JSON.stringify(estados));
  return fichero;
};

// el cliente de Jira de Métricas (crearJira) que conoce esos tickets, avisa de su avance como él y apunta lo que se le pide
export const jiraFalso = (t, tickets) => ({
  tickets: t.mock.fn(async (claves, { alAvanzar }) => {
    alAvanzar(claves.length);
    return { found: tickets, missing: [] };
  }),
});
