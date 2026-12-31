# dikhat

Dilkhat rebuilds a photo out of “I love you” (or happy birthday, happy new year, thank you, माँ) in many languages. Send the result as a gift link, or save it as a page, a video or a picture. Photos stay in the browser and are only uploaded when someone makes a gift link.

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

## Gift links

`/g/<id>` opens a sealed envelope, then the photo with its music. Making a link uploads the photo, the words and up to 60 seconds of the sender’s own song. Anyone with the link can open it. It stops working after 30 days, and the sender can delete it until they close the page.

- **On your computer:** gifts are saved in `.data/` (ignored by git). These links only open on your computer.
- **On Vercel:** in the project, open Storage, create a **private** Blob store and connect it. No code changes are needed. Without a store, making a link shows a message and everything else still works.

### Keeping uploads in check

- The site allows six new links per sender every ten minutes. That count lives in one server's memory, so it only slows a burst down.
- For a real limit, add a rule in the Vercel project under **Firewall → Configure → New Rule**: if Request Path equals `/api/gifts`, then **Rate Limit**. The free plan allows one such rule.
- Every gift page has a **Report** button. A report saves a small file named after the gift in the store's `reports/` folder. To take a gift down, delete its folder under `gifts/`.

### What the browser remembers

The words, mood and music choices, and the links made on that device (so they can be deleted later), are kept in the browser's own storage. The photo and song are never kept, so the page warns before it is closed.

## Music

Four built-in tunes, the sender’s own song file, or a Spotify link. Spotify only plays in its own player, so it appears in gift links; saved pages and videos use the music box instead.
