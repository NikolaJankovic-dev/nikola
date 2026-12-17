# Nikola Jankovic portfolio

React 19 and TanStack Start in SPA mode, with React Three Fiber, UI SDK and Tailwind CSS. The shared layout in `src/App.tsx` keeps the four home sections mounted across route changes. Projects and About render their content below the same expanding image.

## Development

Tested with Node 24 and pnpm 12.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Verification

```sh
pnpm typecheck
pnpm build
pnpm exec playwright install chromium
pnpm test
```

The tests use the built files in `dist/client`. Rebuild after changing the app. Set `CHROMIUM_PATH` to use an existing Chromium executable. Playwright simulates desktop wheel events and mobile swipes and checks the image bounds, node continuity, and return navigation. It blocks external network requests.

Firebase Hosting serves `dist/client` with a fallback to `index.html`. The production build creates this shell automatically.

## Styling

The app imports CSS Modules directly. Tailwind utilities are available without Preflight so the original browser defaults remain intact. Legacy SCSS files are not compiled by Vite. Fonts and main section images are local. Some project and biography images still use remote URLs.
