# dikhat

Dilkhat rebuilds a photo out of “I love you” (or happy birthday, thank you, माँ) in many languages. Save the result as a gift page, a video or a picture. Photos are processed in the browser and are never uploaded.

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Command             | What it does               |
| ------------------- | -------------------------- |
| `npm run build`     | Production build           |
| `npm start`         | Serve the production build |
| `npm run lint`      | ESLint                     |
| `npm run typecheck` | TypeScript                 |
| `npm run format`    | Prettier                   |

## Built with

Next.js (App Router), React, TypeScript, Tailwind CSS, Canvas, Web Audio and MediaRecorder.

## Where things are

- `src/components/` – the page: stage, crop preview and editor. `use-studio.ts` connects them to the engine.
- `src/lib/engine/` – draws the words, plays the reveal and the music.
- `src/lib/occasions.ts` – the phrases for each occasion.
- `src/lib/gift-page.ts`, `src/lib/video.ts` – what gets saved.
- `scripts/build-gift-runtime.mjs` – bundles the engine into `public/gift-runtime.js`, which is copied into every saved gift page so it works offline. Runs by itself before `dev` and `build`.
- `legacy/index.html` – the original single-file version.
