# brand-icons

Canonical brand icon browser with category and keyword search, four color variants
(Light color, Light monochrome, Dark color, and Dark monochrome), SVG downloads,
and transparent PNG exports at 1x, 2x, 4x, and 8x native resolution.

## Development

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm test` for SVG transformation and asset
integrity checks, and `npm run build` to create the deployable site in `dist/`.

## Adding an icon

Icons are added through this repository, not uploaded through the browser page.
Run the commands below from the repository root.

1. **Prepare the SVG.** Export the approved icon as an `.svg` with a valid
	`viewBox` and a transparent background. Use explicit `fill` and `stroke`
	attributes for painted shapes so the color variants can transform them;
	avoid relying on CSS classes or inline styles for colors. Do not embed scripts
	or reference external images or fonts. You only need the original SVG:
	the app generates color variants and PNG exports.

	For the final brand SVG, outlining strokes into filled paths is recommended
	to reduce differences in stroke rendering and scaling across tools. Keep an
	editable original with live strokes. After outlining, retain explicit `fill`
	colors, preserve the `viewBox` and transparent background, and check the icon
	at its native size for visual changes. The app supports both live strokes and
	outlined paths, so outlining is not required.

2. **Stage the asset.** Add the SVG to `icons/staging/`, for example
	`icons/staging/example-icon.svg`. Use a descriptive filename and do not
	overwrite an existing draft. Do not add it directly to `icons/final/`.
	Staged icons do not appear in the browser. You can choose the category and
	keywords yourself and include them in the agent request; the agent handles
	the metadata structure and formatting.

3. **Run the coding agent.** Open the repository in your coding agent and
	specify the staged files to process. For example:

	```text
	Process icons/staging/example-icon.svg for the brand icon library.
	Category: people
	Keywords: example, person, user
	Inspect the SVG and existing metadata conventions. Check for duplicate
	assets, filenames, and IDs. Use my supplied category and keywords unchanged.
	Suggest values only for fields I have not supplied. Ask before changing or
	expanding my keywords, or if my category is not supported. Propose a title
	and ask me to confirm ambiguous choices before moving the file.
	Move the approved SVG unchanged to icons/final/<category>/ and add its
	entry to src/metadata.json, preserving the existing formatting, field order,
	and entries. Do not overwrite existing icons or process other staged files.
	Use the actual creation date if provided; ask if it is unknown.
	Run npm test and npm run build, and summarize the changes for review.
	Do not commit or push.
	```

	The `Category` and `Keywords` lines are optional. Replace the examples with
	your own values, or omit either line to let the agent suggest that field.
	For multiple icons, provide the values separately for each staged filename.

	The agent should use an existing category: `analytics`, `cloud`, `devops`,
	`document`, `finance`, `general`, `hardware`, `industry`, `iot`, `media`,
	`network`, `people`, `security`, or `support`. Adding files to staging does
	not run the agent automatically; you must request this step explicitly.
	Review the generated metadata against this example:

	```json
	{
	  "id": "people-example-icon",
	  "title": "example icon",
	  "category": "people",
	  "filename": "icons/final/people/example-icon.svg",
	  "keywords": ["example", "person", "user"],
	  "created_at": "2026-11-26"
	}
	```

	Check the unique ID, readable title, useful search keywords, and actual
	creation date in `YYYY-MM-DD` format. The filename is relative to the
	repository root, not `src/`, and must match the asset's path and capitalization.
	The agent must keep the JSON valid and match the existing metadata formatting,
	including the keyword array layout. Existing entries must remain unchanged.

4. **Validate and preview.** Confirm the agent's tests and production build
	passed. To run the checks yourself and preview locally:

	```sh
	npm ci
	npm test
	npm run build
	npm run dev
	```

	Open the local URL printed by Vite. Find the icon by name, category, and
	keyword; check all four color variants and try SVG and PNG downloads.
	Fix any failing tests or build errors before publishing.

5. **Submit the change.** Review the final SVG and metadata diff, including
	the removal of the processed draft if it was already tracked in staging.
	Leave unrelated staged icons untouched. Commit the approved changes, then push
	your contribution branch and open a pull request:

	```sh
	git add icons/final/people/example-icon.svg src/metadata.json
	git commit -m "Add example icon"
	git push -u origin HEAD
	```

	Replace the example path and commit message with your icon's details. Use
	your team's review process; merging into `main` triggers the Pages deployment.

6. **Verify publication.** In GitHub **Actions**, open the latest
	**Deploy brand-icons to GitHub Pages** run and confirm both `build` and
	`deploy` succeed. Refresh the published site and check the new icon. Files
	copied into the repository without a metadata entry will not be listed.

## GitHub Pages

The `Deploy brand-icons to GitHub Pages` workflow builds and deploys `main` on every push.
In the repository settings, open **Pages** and set the build and deployment
source to **GitHub Actions**. After the first successful workflow run, the site
will be available at <https://effective-adventure-zqe8qyg.pages.github.io/>.
The site is private and requires signing in with a GitHub account that has
access to this repository.

Vite uses relative asset paths so the built site works from the repository's
GitHub Pages subpath as well as the local development server.

Icons and keywords come from `src/metadata.json` and `icons/final/`. Original assets
are never modified. Light variants use black foregrounds; dark variants use white
foregrounds. Color variants preserve accent colors, and monochrome variants map
all painted shapes to the foreground color. PNG exports keep a transparent background.
