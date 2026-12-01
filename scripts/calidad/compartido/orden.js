import { spawnSync } from 'node:child_process';

export const ejecutarOrden = (argv, cwd, construir) => {
  try {
    return spawnSync(process.execPath, construir(argv.slice(2), cwd), { cwd, stdio: 'inherit' }).status ?? 1;
  } catch (error) {
    console.error(error.message);
    return 2;
  }
};
