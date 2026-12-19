# Drink N Think — Next.js

The Drink N Think website, built with Next.js App Router and TypeScript.

Requires Node.js 20.9 or newer.

```sh
cd drinknthink.club
npm ci
npm run dev
```

Open http://localhost:3000 after starting the development server yourself.

```sh
npm run typecheck
npm run lint
npm run build
npm start
```

`npm start` serves the production build. Both `dev` and `start` launch a server; `build` only generates the production output.

- `app/layout.tsx`: document shell, fonts, global styles, and metadata.
- `app/page.tsx`: App Router home route.
- `components/`: original site components; interactive components use client boundaries.
- `styles/`: existing design and responsive styles, imported in their original order.
- `public/`: local images, videos, icons, and attribution files, copied so this app can run independently.

Browser media preferences are initialized after hydration. GSAP scroll animations, Lenis scrolling, video controls, dialogs, anchor navigation, and reduced-motion behavior are retained. Standard image and video elements preserve the original animation and media behavior.

The original `noindex,nofollow` robots setting is preserved in the Next.js metadata. Change it in `app/layout.tsx` when the site is ready to be indexed.

## AWS Amplify

Connect this repository in Amplify as a single app (leave monorepo disabled). The root `amplify.yml` installs dependencies with npm, builds with Node.js 22, and deploys `.next`.
