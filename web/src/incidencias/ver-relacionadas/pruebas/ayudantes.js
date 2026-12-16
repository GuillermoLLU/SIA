export const dobleClic = (elemento) => elemento.dispatchEvent(new window.MouseEvent('dblclick', { bubbles: true }));

export const abribles = (html) => [...html.matchAll(/data-abrir="([^"]*)" title="Doble clic para abrirla"/g)].map(([, id]) => id);
