# Security practices

How this repository keeps the app and its users safe. The disclosure policy is in [../SECURITY.md](../SECURITY.md).

## Secrets

- No secrets, tokens or credentials in the repository, commit history, logs, prompts or the browser bundle.
  Anything Vite inlines (`import.meta.env.VITE_*`) is public.
- `gitleaks` runs in `npm run check` and as a dedicated CI job. Its configuration is `.gitleaks.toml`.

## Dependencies

- Runtime dependencies ship to every visitor; `npm audit --omit=dev` fails the gates on a moderate or higher
  advisory. Development dependencies are limited to the toolchain listed in [STACK.md](STACK.md).
- Dependabot opens weekly updates for npm packages and GitHub Actions.
- Commit the generated `package-lock.json` so installs are reproducible.

## Code

- No `eval`, dynamic `Function` construction or `dangerouslySetInnerHTML`; React escapes rendered text.
- User input is validated before use and never written into URLs or storage without encoding.

## Deployment

- The Pages workflow deploys only after `npm run check` passes on `main`.
