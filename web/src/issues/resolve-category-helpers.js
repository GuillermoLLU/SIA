const plain = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const filterCategories = (categories, query) => {
  const q = plain(query);
  return categories.filter((c) => plain(c.label).includes(q)).map((c) => c.id);
};
