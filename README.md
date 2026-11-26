# brand-icons

Canonical brand icon browser with category and keyword search, four color variants,
SVG downloads, and transparent PNG exports at 1x, 2x, 4x, and 8x native resolution.

## Development

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm test` for SVG transformation and asset
integrity checks, and `npm run build` to create the deployable site in `dist/`.

## GitHub Pages

The `Deploy brand-icons to GitHub Pages` workflow builds and deploys `main` on every push.
In the repository settings, open **Pages** and set the build and deployment
source to **GitHub Actions**. After the first successful workflow run, the site
will be available at <https://canonical.github.io/brand-icons/>.

Vite uses relative asset paths so the built site works from the repository's
GitHub Pages subpath as well as the local development server.

Icons and keywords come from `metadata.json` and `icons/final/`. Original assets
are never modified. Light variants use black foregrounds; dark variants use white
foregrounds. Color variants preserve accent colors, and monochrome variants map
all painted shapes to the foreground color. PNG exports keep a transparent background.
