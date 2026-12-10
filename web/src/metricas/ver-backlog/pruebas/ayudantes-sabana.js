export const laSabana = (m, ui) => {
  const [, , titulo, , estado] = ui.hoySheet.cols;
  return { lista: ui.hoySheet.list, nombres: ui.hoySheet.cols.map(([nombre]) => nombre), titulo: [0, 1, 2].map((i) => titulo[1](m, i)), estado: [0, 1, 2].map((i) => estado[1](m, i)) };
};
