export const deLaIssue = (raiz, selector, id) => [...raiz.querySelectorAll(selector)].find((elemento) => elemento.dataset.issue === id);
