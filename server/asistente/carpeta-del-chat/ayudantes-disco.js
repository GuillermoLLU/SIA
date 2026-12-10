import fs from 'node:fs';
import path from 'node:path';
import { mismaRuta } from './ayudantes.js';
import { ENLACE, INSTRUCCIONES } from './constantes.js';

const ponerInstrucciones = (instrucciones, plantilla, renombrar) => {
  if (!fs.existsSync(instrucciones)) fs.copyFileSync(plantilla, instrucciones);
  const texto = fs.readFileSync(instrucciones, 'utf8');
  const vigente = renombrar(texto);
  if (vigente !== texto) fs.writeFileSync(instrucciones, vigente);
};

const destinoDe = (enlace) => (fs.lstatSync(enlace, { throwIfNoEntry: false })?.isSymbolicLink() ? fs.readlinkSync(enlace) : null);

const enlazar = (enlace, skills) => {
  const destino = destinoDe(enlace);
  if (destino && mismaRuta(destino, skills)) return;
  if (destino) fs.unlinkSync(enlace);
  fs.mkdirSync(skills, { recursive: true });
  fs.symlinkSync(skills, enlace, 'junction');
};

export const preparar = ({ carpeta, plantilla, skills, renombrar }) => {
  fs.mkdirSync(carpeta, { recursive: true });
  ponerInstrucciones(path.join(carpeta, INSTRUCCIONES), plantilla, renombrar);
  enlazar(path.join(carpeta, ENLACE), skills);
};
