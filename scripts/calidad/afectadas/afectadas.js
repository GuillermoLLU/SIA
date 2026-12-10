import { listarAfectadas } from './listar.js';

process.exitCode = listarAfectadas(process.argv, process.cwd());
