export const opciones = (html) => [...html.matchAll(/data-pick-opt="([^"]*)"/g)].map((m) => m[1]);
