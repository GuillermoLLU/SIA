import { COMUN, COMUN_PARA_TODOS, FORMA_DEL_ID } from './constantes.js';

export const plantilla = (id) => `---
name: ${id}
description: "Describe cuándo debe activarse esta skill y qué hace."
commandLabel: "Nombre visible en la paleta"
commandDescription: "Descripción corta para la paleta"
category: data
version: 1.0.0
enabled: true
---

# ${id}

Instrucciones para el agente…

## Proceso

1. …
2. …

## Reglas

- Nunca persistas nada sin confirmación explícita del usuario.
`;

export const idLimpio = (texto) => {
  const id = texto.toLowerCase();
  return FORMA_DEL_ID.test(id) ? id : null;
};

export const nombreDelProyecto = (visibilidades, id, conocido) => visibilidades.find((visibilidad) => visibilidad.id === id)?.name ?? conocido ?? 'otro proyecto';

export const opcionesDeVisibilidad = (visibilidades, actual, esDueno) => {
  const opciones = [{ value: '', label: COMUN_PARA_TODOS, disabled: !esDueno }, ...visibilidades.map((visibilidad) => ({ value: visibilidad.id, label: visibilidad.name }))];
  const elegida = opciones.find((opcion) => opcion.value === actual && !opcion.disabled) ?? opciones.find((opcion) => !opcion.disabled);
  return { opciones, elegida: elegida?.value ?? '' };
};

export const etiqueta = (visibilidades, skill) => (skill.scope ? nombreDelProyecto(visibilidades, skill.scope, skill.scopeName ?? 'proyecto eliminado') : COMUN);

export const listaDeFicheros = (ficheros) => [...ficheros].map(([path, content]) => ({ path, content }));
