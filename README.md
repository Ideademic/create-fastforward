# create-fastforward

Scaffold a new [FastForward](https://fastforward.ideademic.com) project — Preact + Hapi.js + PostgreSQL + Docker.

## Usage

```bash
# npm
npm create fastforward

# pnpm
pnpm create fastforward

# yarn
yarn create fastforward
```

You can also pass a project name directly:

```bash
npm create fastforward my-app
```

## Options

| Flag | Description |
|------|-------------|
| `--name <name>` | Project name |
| `--pm <pm>` | Package manager (`npm`, `pnpm`, `yarn`) |
| `--no-git` | Skip git initialization |
| `--no-install` | Skip dependency installation |
| `--no-env` | Skip copying `.env.example` to `.env` |
| `-y`, `--yes` | Accept all defaults (non-interactive) |
| `-v`, `--version` | Show version |
| `-h`, `--help` | Show help |

## Examples

```bash
# Interactive mode
npm create fastforward

# Non-interactive with all defaults
npm create fastforward my-app -y

# CI-friendly: no install, no git
npm create fastforward my-app -y --no-install --no-git
```

## What It Does

1. Downloads the latest FastForward template from GitHub
2. Removes docs, lock files, and build artifacts
3. Sets your project name in `package.json`
4. Generates a project-specific `README.md`
5. Optionally copies `.env.example` to `.env`
6. Optionally installs dependencies
7. Optionally initializes a git repository with an initial commit

## License

Apache 2.0
