export const conAlmacen = (t) => {
  const antes = globalThis.localStorage;
  globalThis.localStorage = window.localStorage;
  t.after(() => { globalThis.localStorage = antes; });
};
