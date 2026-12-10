export const clases = () => [...document.body.classList].sort();

export const moverElRaton = (y) => document.dispatchEvent(new window.MouseEvent('mousemove', { clientY: y }));
