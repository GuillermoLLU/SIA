import { registerHooks } from 'node:module';

const mutant = JSON.parse(process.env.SIA_MUTANT);
registerHooks({
  load(url, context, nextLoad) {
    const result = nextLoad(url, context);
    if (url !== mutant.url) return result;
    return { ...result, source: String(result.source).replace(mutant.find, () => mutant.replace) };
  },
});
