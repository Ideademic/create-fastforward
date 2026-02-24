import fs from 'node:fs';
import * as p from '@clack/prompts';
import pc from 'picocolors';
import mri from 'mri';
import { runPrompts } from './prompts.js';
import { fetchTemplate } from './fetch-template.js';
import { postProcess, readTemplateVersion } from './post-process.js';
import { resolveProjectDir, run, installCommand, detectPackageManager } from './utils.js';

const HELP = `
  ${pc.bold('create-fastforward')} — scaffold a new FastForward project

  ${pc.bold('Usage:')}
    npm create fastforward [project-name] [options]
    pnpm create fastforward [project-name] [options]
    yarn create fastforward [project-name] [options]

  ${pc.bold('Options:')}
    --name <name>      Project name
    --pm <pm>          Package manager (npm, pnpm, yarn)
    --no-git           Skip git initialization
    --no-install       Skip dependency installation
    --no-env           Skip copying .env.example to .env
    -y, --yes          Accept all defaults (non-interactive)
    -v, --version      Show version
    -h, --help         Show this help
`;

export async function main(argv) {
  const args = mri(argv, {
    alias: { h: 'help', v: 'version', y: 'yes' },
    boolean: ['help', 'version', 'yes', 'git', 'install', 'env'],
    default: { git: true, install: true, env: true },
    string: ['name', 'pm'],
  });

  if (args.help) {
    console.log(HELP);
    return;
  }

  if (args.version) {
    // Read CLI package version
    const { createRequire } = await import('node:module');
    const require = createRequire(import.meta.url);
    const pkg = require('../package.json', { with: { type: 'json' } });
    console.log(pkg.version);
    return;
  }

  p.intro(pc.bold(pc.cyan('create-fastforward')));

  // Determine the project name from positional arg, --name, or prompt
  const positionalName = args._[0];
  const defaultName = args.name ?? positionalName;

  let opts;

  if (args.yes) {
    // Non-interactive: use defaults + any explicit flags
    opts = {
      name: defaultName || 'my-fastforward-app',
      pm: args.pm || detectPackageManager(),
      git: args.git,
      install: args.install,
      copyEnv: args.env,
    };
  } else {
    opts = await runPrompts(defaultName);
  }

  const projectDir = resolveProjectDir(opts.name);

  // Check if directory already exists and is non-empty
  if (fs.existsSync(projectDir) && fs.readdirSync(projectDir).length > 0) {
    p.cancel(`Directory ${pc.bold(opts.name)} already exists and is not empty.`);
    process.exit(1);
  }

  // --- Download template ---
  const s = p.spinner();
  s.start('Downloading FastForward template');
  await fetchTemplate(projectDir);
  s.stop('Template downloaded');

  // --- Read version from the template ---
  const templateVersion = readTemplateVersion(projectDir);

  // --- Post-process ---
  s.start('Setting up project');
  postProcess(projectDir, { name: opts.name, copyEnv: opts.copyEnv });
  s.stop('Project configured');

  // --- Install dependencies ---
  if (opts.install) {
    s.start(`Installing dependencies with ${opts.pm}`);
    run(installCommand(opts.pm), projectDir);
    s.stop('Dependencies installed');
  }

  // --- Git init ---
  if (opts.git) {
    s.start('Initializing git repository');
    run('git init', projectDir);
    run('git add -A', projectDir);
    run('git commit -m "Initial commit from create-fastforward"', projectDir);
    s.stop('Git repository initialized');
  }

  // --- Done ---
  const relative = projectDir === process.cwd()
    ? '.'
    : opts.name;

  const nextSteps = [`cd ${relative}`];
  if (!opts.install) nextSteps.push(installCommand(opts.pm));
  if (!opts.copyEnv) nextSteps.push('cp .env.example .env');
  nextSteps.push('docker compose up postgres -d');
  nextSteps.push('npm run migrate');
  nextSteps.push('npm run dev');

  p.note(nextSteps.join('\n'), 'Next steps');

  p.outro(
    `${pc.green('Done!')} FastForward ${pc.dim(`v${templateVersion}`)} scaffolded into ${pc.bold(relative)}`,
  );
}
