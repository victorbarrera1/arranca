// Revisa qué programas tiene instalados la persona.
import { spawnSync } from 'node:child_process';

export const AGENTES = [
  {
    id: 'claude',
    nombre: 'Claude Code',
    empresa: 'Anthropic',
    comando: 'claude',
    instalar: 'npm install -g @anthropic-ai/claude-code',
    cuenta: 'Necesitas una suscripción de Claude (Pro o superior) o una clave de API de Anthropic.',
    archivo: 'CLAUDE.md',
  },
  {
    id: 'codex',
    nombre: 'Codex',
    empresa: 'OpenAI',
    comando: 'codex',
    instalar: 'npm install -g @openai/codex',
    cuenta: 'Necesitas un plan de ChatGPT que incluya Codex o una clave de API de OpenAI.',
    archivo: 'AGENTS.md',
  },
  {
    id: 'opencode',
    nombre: 'OpenCode',
    empresa: 'código abierto',
    comando: 'opencode',
    instalar: 'npm install -g opencode-ai',
    cuenta: 'Es gratis y funciona con varios proveedores de modelos; algunos tienen planes gratuitos y otros cobran.',
    archivo: 'AGENTS.md',
  },
];

/** Devuelve la versión del programa o null si no está instalado. */
export function versionDe(comando) {
  // Para las pruebas: ARRANCA_INSTALADOS="git,claude" simula lo que hay instalado.
  if (process.env.ARRANCA_INSTALADOS !== undefined) {
    return process.env.ARRANCA_INSTALADOS.split(',').includes(comando) ? 'instalado' : null;
  }
  const r = spawnSync(comando, ['--version'], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
    timeout: 10000,
  });
  if (r.error || r.status !== 0) return null;
  return (r.stdout || r.stderr).trim().split('\n')[0] || 'instalado';
}

export function nodeSirve(version = process.versions.node) {
  return Number.parseInt(version.split('.')[0], 10) >= 20;
}

export function comoInstalarGit(plataforma = process.platform) {
  if (plataforma === 'win32') return 'winget install Git.Git   (o descárgalo de https://git-scm.com/download/win)';
  if (plataforma === 'darwin') return 'xcode-select --install';
  return 'sudo apt install git   (o el gestor de paquetes de tu sistema)';
}
