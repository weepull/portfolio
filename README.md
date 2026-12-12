# Vipul Parmar, portfolio

Vision AI engineer. I train video generation models at work and build football computer vision on the side.

The site is one page built around an onion skin idea from animation: the name in the hero is a set of spring letters that leave ghost frames behind them as you move through them or scroll.

## Stack

- Next.js 14 (App Router), React 18, TypeScript
- Plain CSS in `src/app/globals.css`, no animation libraries
- One canvas for the hero letters (`src/components/onion.tsx`)

## Edit the content

Every fact on the site lives in `src/data/portfolio.ts`: bio, links, projects, experience, skills, publications and the certification. Images are in `public/img/`, the resume is `public/Vipul_Parmar_Resume.pdf`.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Design mocks

`mocks/` holds the five standalone HTML concepts explored before the build (rack focus, onion skin, timecode, darkroom, network). Serve that folder with any static server, for example `python3 -m http.server 5173 -d mocks`.

## Performance notes

- The hero loop sleeps when the letters are at rest and pauses when the hero is off screen.
- Physics runs at a fixed 60 Hz, so 120 Hz displays behave the same.
- Only `transform` and `opacity` animate. No backdrop blur, no animated filters, native scrolling.
- Respects `prefers-reduced-motion`.
