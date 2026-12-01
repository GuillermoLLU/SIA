import { Stryker } from '@stryker-mutator/core';
import { mutar } from './mutar.js';

process.exitCode = await mutar(process.argv, process.cwd(), Stryker);
