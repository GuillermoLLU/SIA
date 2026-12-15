import fs from 'node:fs';
import path from 'node:path';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FOTO_DE_REMEDY } from './constantes.js';

export const abrirEquipo = async (pagina) => {
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.click(conMarca('abrir-equipo'));
};

export const deLaBase = async (pedir, email) => (await pedir('/users')).users.filter((persona) => persona.email === email);

export const respuestaA = (pagina, metodo) => pagina.waitForResponse((respuesta) => respuesta.request().method() === metodo && new URL(respuesta.url()).pathname.startsWith('/api/users'));

export const conFotoDeRemedy = (casa) => {
  fs.mkdirSync(path.join(casa, 'workspace', 'issues'), { recursive: true });
  fs.writeFileSync(path.join(casa, 'workspace', 'issues', 'foto.json'), JSON.stringify(FOTO_DE_REMEDY));
  return {};
};
