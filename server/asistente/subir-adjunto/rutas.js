import fs from 'node:fs';
import path from 'node:path';
import { failed, json, readBody } from '../../shared/http.js';
import { nombreDeAdjunto, problemaDelAdjunto } from './ayudantes.js';

export const rutaSubirAdjunto = (carpeta) => {
  let turno = 0;
  return async (req, res) => {
    try {
      const cuerpo = (await readBody(req)) ?? {};
      const problema = problemaDelAdjunto(cuerpo);
      if (problema) return json(res, 400, { error: problema });
      turno += 1;
      const nombre = nombreDeAdjunto(cuerpo.name ?? '', turno);
      const ruta = path.join(carpeta, nombre);
      fs.writeFileSync(ruta, Buffer.from(cuerpo.data, 'base64'), { flag: 'wx', mode: 0o600 });
      return json(res, 200, { ok: true, name: nombre, absPath: ruta });
    } catch (error) {
      return failed(json, res, error);
    }
  };
};
