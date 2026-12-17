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
pnpm check
pnpm build
pnpm exec playwright install chromium
pnpm test
```

The tests use the built files in `dist/client`. Rebuild after changing the app. Set `CHROMIUM_PATH` to use an existing Chromium executable. Playwright simulates desktop wheel events and mobile swipes and checks the image bounds, node continuity, and return navigation. It also checks both dialogs and mocks the EmailJS response. All external network requests are blocked.

Firebase Hosting serves `dist/client` with a fallback to `index.html`. The production build creates this shell automatically.

## Styling

The app imports CSS Modules directly. Tailwind utilities are available without Preflight so the original browser defaults remain intact. Shared colors, fonts, spacing, image dimensions and transition timing live in `src/styles/tokens.css`. Use Tailwind utilities for layout and CSS Modules for component-specific states and animations. The Projects and About previews share `SectionPreview`. Its image must remain mounted during navigation so the browser can animate both directions.

Use the shared `ActionButton`, `ActionLink`, `TextField` and `Dialog` components in `src/components/ui`. UI SDK handles form labels and modal interactions. Fonts and main section images are local. Some project and biography images still use remote URLs.

## Code organization

- `src/routes` contains TanStack file routes. The router generates `src/routeTree.gen.ts`.
- `src/components` contains the persistent layout, navigation, home sections and contact form.
- `src/features` groups project and biography components with their local styles.

Use pnpm 12.18.0 as specified in the package manifest. Run `pnpm format` to format files and `pnpm check` for strict TypeScript, ESLint and Prettier checks.
