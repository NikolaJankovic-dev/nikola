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

Use Tailwind utilities for layout and styling. Preflight stays off to preserve the original typography and spacing. Shared design tokens live in `src/styles/tokens.css`. The `compact:` and `phone:` variants apply up to 950px and 550px respectively. The lightsaber illustration uses a CSS Module for its gradients and structural selectors.

Motion transitions live in `src/lib/motion.ts`. Both route previews use `SectionPreview`. Keep its image mounted across navigation so the same element expands and shrinks. The tests sample image bounds during both transitions. The starfield and project cards use motion values so pointer movement does not update React state.

Use the shared `ActionButton`, `ActionLink`, `TextField` and `Dialog` components in `src/components/ui`. UI SDK handles form labels and modal interactions. Fonts and main section images are local. Some project and biography images still use remote URLs.

## Code organization

- `src/routes` contains TanStack file routes. The router generates `src/routeTree.gen.ts`.
- `src/components` contains the persistent layout, navigation and shared UI controls.
- `src/features` groups the home sections, contact form, projects and biography.

- `src/hooks` handles section navigation and gestures.

Use pnpm 12.18.0 as specified in the package manifest. Run `pnpm format` to format files and `pnpm check` for strict TypeScript, ESLint and Prettier checks.
