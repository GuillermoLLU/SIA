export const FICHERO = '.repo-env.sh';
export const IDENTIDADES = ['COPILOT_GITHUB_TOKEN', 'GH_TOKEN', 'GITHUB_TOKEN'];
export const ARGUMENTOS = ['--bash-env', 'on'];
export const GUION = `if [ -n "$SIA_GH_TOKEN" ]; then export GH_TOKEN="$SIA_GH_TOKEN" GITHUB_TOKEN="$SIA_GH_TOKEN"; fi
if [ -n "$SIA_USER_BASH_ENV" ] && [ -r "$SIA_USER_BASH_ENV" ]; then . "$SIA_USER_BASH_ENV"; fi
`;
