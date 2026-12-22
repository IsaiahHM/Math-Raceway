# Maths Raceway

Fast-paced speed and accuracy maths quiz game aligned to the **New Zealand (Te Mātaiaho, Years 9–13)** and **Australia (Years 7–10)** curricula.

## Features
- **Play Modes**: Solo, 1 vs 1 head-to-head, and Group multiplayer (up to 30 players) with room codes, live leaderboards, and Host Watch-only mode.
- **Difficulty Modes**: Simple, Standard, Extension, Mixed, and Dynamic (adapts gradually after 2 consecutive right or wrong answers), plus **Game Difficulty** vs **Individual Difficulty** in Group mode.
- **3rd-Person Sprint World**: Theme-matched forward-running chase animation with hurdle vaults on correct answers and wall crashes on wrong answers or timeouts.
- **Accounts, Coins & Shop**: Sign in with Email/Password/Username, Google, or Apple; earn 1 coin per 10 points to unlock 48 unique profile icons and 6 app themes.

## Running Locally

```bash
ruby server.rb 8766
```

Then open `http://127.0.0.1:8766/` in your browser.

## Deploying to Cloudflare Workers (Solo + 1 vs 1 + Group)

1. Log in to [dash.cloudflare.com](https://dash.cloudflare.com) and go to **Workers & Pages → Create → Workers → Import a repository**.
2. Connect your GitHub repository (`IsaiahHM/Math-Raceway`).
3. Keep the default deploy command (`npx wrangler deploy`) and click **Save and Deploy**.

Cloudflare serves the frontend via Workers Static Assets (`wrangler.jsonc`) and runs live 1 vs 1 / Group rooms in a SQLite-backed Durable Object (`RacewayRoom` in `src/worker.js`).
