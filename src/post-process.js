import fs from 'node:fs';
import path from 'node:path';

/** Directories and files to remove from the scaffolded project. */
const REMOVE = [
  'docs',
  'dist',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
];

/** Recursively remove .DS_Store files. */
function removeDSStore(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      removeDSStore(full);
    } else if (entry.name === '.DS_Store') {
      fs.rmSync(full);
    }
  }
}

/**
 * Read the template's package.json version before we modify it.
 */
export function readTemplateVersion(projectDir) {
  const pkgPath = path.join(projectDir, 'package.json');
  if (!fs.existsSync(pkgPath)) return 'unknown';
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
  return pkg.version ?? 'unknown';
}

/**
 * Strip unwanted files, update package.json, generate README, and
 * optionally copy .env.example to .env.
 */
export function postProcess(projectDir, { name, copyEnv }) {
  // --- Remove unwanted files/dirs ---
  for (const target of REMOVE) {
    const full = path.join(projectDir, target);
    if (fs.existsSync(full)) {
      fs.rmSync(full, { recursive: true, force: true });
    }
  }
  removeDSStore(projectDir);

  // --- Update package.json ---
  const pkgPath = path.join(projectDir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    pkg.name = name;
    delete pkg.pnpm;
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  }

  // --- Generate project README ---
  const readme = `# ${name}

Built with [FastForward](https://fastforward.ideademic.com) — Preact + Hapi.js + PostgreSQL + Docker.

## Getting Started

\`\`\`bash
# Start Postgres
docker compose up postgres -d

# Run database migrations
npm run migrate

# Start the app
npm run dev
\`\`\`

Open \`http://localhost:5173\`.

See the [FastForward docs](https://fastforward.ideademic.com) for full documentation.
`;
  fs.writeFileSync(path.join(projectDir, 'README.md'), readme);

  // --- Copy .env.example to .env ---
  if (copyEnv) {
    const envExample = path.join(projectDir, '.env.example');
    const envFile = path.join(projectDir, '.env');
    if (fs.existsSync(envExample)) {
      fs.copyFileSync(envExample, envFile);
    }
  }
}
