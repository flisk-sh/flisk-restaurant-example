# Contributing to flisk-restaurant-example

## Set up and verify

Install Bun, Docker, Tilt and the Flisk CLI. Run `bun install --frozen-lockfile` and `bun test --max-concurrency 1`, then `bun run --filter '*-app' test` for the frontends. Run `bun run flisk:project`, then `bun run flisk:up` and follow `DEMO_GUIDE.md`. Stop with `flisk down`.

## Submit a change

Fork the repository and create a branch from the default branch. Keep the change focused. Use a short commit subject such as `docs: clarify local setup` and sign off with `git commit -s`.

Open a pull request against the default branch. Explain what changed, link the issue, and list the checks you ran.
