import fs from 'node:fs';

export const issueDe = (foto, id) => {
  try {
    return JSON.parse(fs.readFileSync(foto, 'utf8')).issues.find((issue) => issue.id === id) ?? null;
  } catch {
    return null;
  }
};
