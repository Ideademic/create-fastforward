import * as p from '@clack/prompts';
import { detectPackageManager, validateProjectName } from './utils.js';

/**
 * Run the interactive prompt flow. Returns the gathered options.
 * If the user cancels at any point, process.exit(0) is called.
 */
export async function runPrompts(defaultName) {
  const detectedPM = detectPackageManager();

  const opts = await p.group(
    {
      name: () =>
        p.text({
          message: 'Project name',
          placeholder: defaultName || 'my-fastforward-app',
          defaultValue: defaultName || 'my-fastforward-app',
          validate: validateProjectName,
        }),
      pm: () =>
        p.select({
          message: 'Package manager',
          initialValue: detectedPM,
          options: [
            { value: 'npm', label: 'npm' },
            { value: 'pnpm', label: 'pnpm' },
            { value: 'yarn', label: 'yarn' },
          ],
        }),
      git: () =>
        p.confirm({
          message: 'Initialize a git repository?',
          initialValue: true,
        }),
      install: () =>
        p.confirm({
          message: 'Install dependencies?',
          initialValue: true,
        }),
      copyEnv: () =>
        p.confirm({
          message: 'Copy .env.example to .env?',
          initialValue: true,
        }),
    },
    {
      onCancel: () => {
        p.cancel('Setup cancelled.');
        process.exit(0);
      },
    },
  );

  return opts;
}
