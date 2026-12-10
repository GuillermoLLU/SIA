export const ultimaPublicada = async (db) => {
  try {
    return (await db?.from('app_version').select('version, url, notes').eq('id', 1).single())?.data || null;
  } catch {
    return null;
  }
};
