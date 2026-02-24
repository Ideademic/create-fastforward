import { execSync } from 'node:child_process';
import path from 'node:path';

/**
 * Detect which package manager invoked the CLI via npm_config_user_agent.
 * Falls back to "npm".
 */
export function detectPackageManager() {
  const ua = process.env.npm_config_user_agent ?? '';
  if (ua.startsWith('pnpm')) return 'pnpm';
  if (ua.startsWith('yarn')) return 'yarn';
  return 'npm';
}

/**
 * Validate a project directory name.
 * Returns an error string or undefined if valid.
 */
export function validateProjectName(name) {
  if (!name) return 'Project name is required';
  if (/[<>:"/\\|?*]/.test(name)) return 'Name contains invalid characters';
  if (name.startsWith('.') || name.startsWith('-')) return 'Name cannot start with a dot or dash';
  if (name !== name.trim()) return 'Name cannot have leading or trailing spaces';
  return undefined;
}

/**
 * Run a shell command in a given directory (sync). Returns stdout.
 */
export function run(cmd, cwd) {
  return execSync(cmd, { cwd, stdio: 'pipe', encoding: 'utf-8' }).trim();
}

/**
 * Return the run command for a given package manager.
 */
export function installCommand(pm) {
  return `${pm} install`;
}

/**
 * Resolve and return the absolute target directory.
 */
export function resolveProjectDir(name) {
  return path.resolve(process.cwd(), name);
}
