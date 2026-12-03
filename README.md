# Nikhil Rajiv · Portfolio

My portfolio, built as a small 2D block world you can walk through.

**Live:** [nikz055.github.io](https://nikz055.github.io) · **Recruiter mode:** [nikz055.github.io/?mode=recruiter](https://nikz055.github.io/?mode=recruiter)

## What's inside

Eight stations, each holding one part of the portfolio:

| Station | Content |
|---|---|
| Spawn | Welcome, controls and fast travel |
| Character sheet | About me, attributes and interests |
| Library | Education, publications and certificates |
| Quest board | Experience and leadership |
| Treasure vault | Projects |
| Crafting table | Skills |
| Mine | LeetCode stats and a mini-game |
| Mailbox | Contact |

There's also a terminal (press `` ` ``), nine achievements to find, a day/night switch and optional sound. If you'd rather skip the game, **Recruiter mode** shows everything on one plain, printable page.

## Controls

Arrow keys or scroll to walk, `Space` to jump, `E` to open a building. Click blocks to break them and right-click to place them. On phones, use the on-screen buttons and tap a building to open it.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Editing content

All text, projects, links and skills live in [`src/data/portfolio.ts`](src/data/portfolio.ts). The world, the terminal and Recruiter mode all read from that one file. To show a photo on the Character sheet and in Recruiter mode, add it as `public/me.jpg`.

## Deployment

The site is a static Next.js export. Every push to `main` builds it and deploys it to GitHub Pages through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

## Built with

Next.js, React, TypeScript and Tailwind CSS. The world is drawn on a canvas, and every block texture and sound is generated in code, so there are no image or audio files.
