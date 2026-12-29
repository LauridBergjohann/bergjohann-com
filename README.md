# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv@0.17.1 create --template minimal --types ts --add prettier eslint vitest="usages:unit,component" playwright tailwindcss="plugins:none" storybook --install npm bergjohann-com
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

### Test Spatial Surfaces locally

Use Node 24 and npm with sibling checkouts named `spatial-elements` and
`bergjohann-com`. Install once in each checkout with `npm ci`. Start the
library first and wait for both watchers to report that they are ready.

```sh
cd spatial-elements
npm run dev
```

In another terminal, from the same parent directory, run the site.

```sh
cd bergjohann-com
npm run spatial:local
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open [the desk](http://127.0.0.1:5173/de) in a WebGPU browser. Edit a
component in `../spatial-elements/packages/sveltekit/src`. The library
watcher rebuilds the public entry points, then Vite refreshes the site.
The links live only in `node_modules`. TypeScript follows the consumer's
peer dependencies and Vite deduplicates Svelte and Three.js.

Stop the site before switching back. The script restores the two installed
packages offline. A fresh `npm ci` also returns to the lockfile versions.

```sh
npm run spatial:published
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Both Spatial Elements packages are pinned to 1.3.0. Local links are optional.
The desk and the blog index use `src/lib/server/blog.ts`. The monitor and
the section below the hero share one list of the three most recent published
posts. Both keep a link to the blog when no posts are available.

### Checking a new framework release

Before updating either framework here, test its published archives in a
fresh directory with an empty npm cache. For example, run the following
from a temporary directory, using the versions you intend to pin.

```sh
npm pack --cache ./fresh-cache --ignore-scripts @page-sections/core@0.14.0 @page-sections/svelte@0.14.0
npm pack --cache ./fresh-cache --ignore-scripts @spatial-elements/core@1.3.0 @spatial-elements/sveltekit@1.3.0
```

npm can list a version before the archive is available. If a download
returns 404, retry it before starting the deployment. Then update the
lockfile, run `npm ci` in a clean checkout and use `npm ls` to confirm that
the site and the adapter resolve the same Page Sections and Spatial Elements
packages. Run `npm run verify` and test the desk against that installation.

### Transition guidelines

Follow the [Spatial Elements transition guidelines](https://github.com/LauridBergjohann/spatial-elements/blob/main/docs/spatial-surfaces.md#transition-guidelines)
and the [hero documentation](https://spatial-elements.bergjohann.com/docs/sections/hero/).
Use the package clock for travel, reveal and return. The following values describe
the pinned release. Change them in the framework and its regression tests together.

| Interaction             | Owner            | Current behavior                                                                            |
| ----------------------- | ---------------- | ------------------------------------------------------------------------------------------- |
| Hover and selection     | Page Sections    | `--ps-motion-fast` (180 ms), `--ps-ease-fast`                                               |
| Content and controls    | Page Sections    | `--ps-motion-content` (280 ms), `--ps-motion-control` (300 ms)                              |
| Wall prints             | Spatial Elements | 620 ms with `heroMotion`                                                                    |
| Hero, software and blog | Spatial Elements | 900 ms with `heroMotion`, equivalent to `cubic-bezier(.5,0,.5,1)`                           |
| Blog handoff            | Spatial Elements | Mix the entire panel at 57–86% of forward travel. Reverse uses the same interval backwards. |

1. Keep route eligibility in `heroNavigation.ts`. Use `createHeroResolver`,
   `retainSpatialPage` and `preloadSpatialRoute`. Kit owns cached responses.
   Warm local artwork and the Cub worker only when appropriate.
2. In the shared layout, check `spatialNavigationKind` first. Offer the marked
   return layers to `returnToSpatial` once before the ordinary header fade.
   Keep the content, panorama and footer markers intact. Avoid a second clock
   or a separate history handler. Route preparation can extend wall time.
3. Register the whole Blog window and keep the overview panel opaque. Use
   `matchLinks: 'pathname'` for the title bar, navigation and introduction
   links to the same localized index. Preserve filter parameters and native
   article links. Check keyboard, touch and history in each direction.
4. Add a print to `src/lib/deskPrints.ts` with a placement ID, a unique
   `mediaId` and its target hero section ID. The destination wrapper exposes
   the same media ID. Check the last frame against the actual image after
   the stage releases the anchor, including with smooth scrolling. Keep it
   stable when replacing the image or changing the localized URL. The most visible print wins on return.
5. Use `SpatialBackdrop.prepare` with `decodeBackdropImages` for theme changes.
   Subscribe to typed `onSpatialPortal` events and dispose listeners on
   cancellation. The Cub's local pose follows the progress it receives.
6. Verify intermediate frames, cancellation, keyboard focus, scroll restoration,
   Back, Forward and direct entry in `tests/html.e2e.ts`, `tests/portal.e2e.ts`
   and `tests/home.e2e.ts`. Include phone and desktop, both themes, reduced
   motion and the native poster fallback with WebGPU off.

The portrait desk and lobby use `sensorParallax` independently of pointer
`parallax`. Check the extreme tilt positions against the scan control and
the greeting in both languages. Regenerate the day and night WebGPU posters
after changing either camera. Match the monitor surface matrices and Alpine
poster outline to the portrait shot before testing without WebGPU.

### Publishing a blog post locally

Copy a `blog-*.json` file in `src/lib/server/data/blog/`. Give it a new
`blog-` ID, two localised `blog/…` slugs, an ISO timestamp with offset,
and `status: "draft"`. Fill in both translations, image metadata and the
Page Sections array. Use unique section IDs and `layout: "wide"` for both
text and media. Standalone prose uses the Page Sections reading width and
aligns with the text beside the media. Use `mediaSide: "right"` for this layout.
The resolver sets `reading` for article sections. The article header and links
use the same measure. Adjust the `--ps-reading-*` tokens on the article as a
whole. Keep recommendations in `pageEnd` outside the content menu.
Choose tag IDs from `tags.json` and optional `projectIds` from the software
pages. The index, project links, search, RSS and sitemap follow automatically.

Run `npm run check:content`. Open the direct local development URL, for
example `http://127.0.0.1:5173/de/blog/mein-beitrag?preview=1`. Draft
preview is unavailable in production. Set `status` to `published` to list
the post from `publishedAt` onwards. Record significant revisions in
`updatedAt` without changing the original publication order.

### Software portal

The two windows have separate links. The screen surround, keyboard and
mouse are scenery. Click the editor, focus it and press Enter, or use
Software in the main menu. The blog slides away as the zoom begins.
The source holds its pose during route preparation. Camera, project reveals
and the crossfade below the hero share a 900 ms animation clock. Route
loading and graphics preparation happen before it starts. Slow frames
can extend the shot. The editor keeps
its own size and perspective. The route commits independently, so the
first scroll, focus change or link activation can take over. Back and
the home breadcrumb reuse the parked desk. A direct visit to Software
prepares the scene for the return link. Both orientations support the portal. Reduced motion
and unavailable assets retain normal navigation.

`src/lib/alpine.ts` frames the seven original 2400 × 1200 layers in
`static/images/heroes/birka/{light,dark}`. `Mountains.svelte` decodes
the active theme. Only sky, sun or moon, peaks, mist and forest appear
on the desk. A single foreground group holds Birka and the meadow.
`Editor.svelte` supplies the shared editor. `WindowBar.svelte` draws the
same title bar and three logo-coloured circles across the windows.
The links are already present in the server HTML. Their CSS transforms
follow the 2300 × 1000 desk poster or the closer crop of the 1020 × 1632
portrait poster until WebGPU projects them onto the monitor. The portrait
field of view and minimum aspect in `home.ts` determine this crop.
`AlpinePoster.svelte` matches the landscape crop
with CSS using the same seven image URLs. `ProjectWindows.svelte`
uses the same localized links as the project library. Its three backdrop
surfaces also work without WebGPU. Idle time prepares artwork and the model worker.
Route data loads on hover or keyboard focus so a background request for
Software cannot evict an active Blog preload. Only the Software page mounts the three project windows.
The Carbon Cub in `src/lib/carbonCub.ts` uses lofted cross sections,
braced floats and a separate propeller. `cubView.ts` aligns the model with
the tangents of the inbound curve and the climb on return. `cubPose.ts`
projects the grid and axes through the same virtual camera at rest. The
monitor can prepare one worker during idle time. It expires after 30 seconds.
The renderer delivers frames with their corresponding positions. Browsers
without offscreen rendering can draw directly to the canvas.
Page Sections and the game window fade in en route. Spatial Elements appears
behind the aircraft once it arrives. The matching transparent WebP comes
from the model at rest and covers static and reduced-motion views.
The aircraft and editor grid share one surface link, hover outline and
transform. Spatial Elements samples the pointer inside the hero and supplies
the same damped mouse and tilt coordinates to all windows.
The camera pivots around Birka and moves
the distant mountains in the opposite direction to the nearby windows.
The scan sweeps the same light band over the windows and the other linked objects.

The home hero uses `scrollHeader={{ sticky: false }}` to fade the greeting
in its original column and keep the main menu pinned. Detail pages keep their title.

Run `npm run build:preview` with the local packages linked, then run
`npx playwright test tests/portal.e2e.ts tests/monitor.e2e.ts` with
a WebGPU-capable browser. For step-by-step inspection and the projection
contract, see `../spatial-elements/docs/spatial-surfaces.md`.

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.

## Spatial scenes

Only offline asset generation requires a Spatial Elements tools checkout.
`scripts/spatial-tools.mjs` locates it beside this repository, independent
of the current directory. Set `SPATIAL_ELEMENTS_ROOT` to an absolute path
for another checkout with its npm dependencies installed. The website build
uses checked-in assets and the pinned npm packages.

The home, workshop, model-making and brick-design routes return a `scene`
from their page load. The shared stage resolves these destinations on demand
with SvelteKit's `preloadData`. Keep shared object IDs and resources identical
across routes. After replacing GLBs, run `npm run generate:spatial` and include
the generated metadata. `npm run check:content` detects stale revisions.

Open a scene with `?diagnostics=1` to inspect the stage and transitions.
For repeatable frame measurements, run one or two production previews on
different ports, then use a machine with Chrome and WebGPU.

```sh
npm run benchmark:spatial -- http://127.0.0.1:5197 http://127.0.0.1:5198
```

The benchmark alternates the order across three runs and writes screenshots
and raw JSON to `.artifacts/spatial-performance/`. Set `SCENES` to a comma-separated
subset of `desk,garage,bench,bricks,camper,pickup`, `ROUNDS` to the run count and
`BENCH_OUT` to change the output directory. Frame intervals include browser
scheduling and display synchronisation. They are not GPU timestamps.

## Languages and content

### Page Sections integration

Content pages use the published `@page-sections/core` and `@page-sections/svelte`
packages, pinned to 0.14.0. No sibling checkout or workspace alias is needed.

The homepage project cards select `cardTone: "standard"` against a muted section
background. References use centered features with standard icon circles. Panels use `tone` with the
same `standard`/`muted` palette; the imprint publisher explicitly selects muted.
Navigation elevation, neutral menu text and hero eyebrow/paragraph spacing come
from the package. Host preference groups share its `--ps-navigation-shadow` token
on their own surface to preserve a single outline and unclipped tooltips.
Primary action text uses the inverse surface color: white in light mode and dark
text on the lighter teal accent in dark mode.

- The localized content API serves public `PageData` and `SectionData` models with
  site routing and SEO metadata. There is no `SectionTypeMap` augmentation.
  Bilingual page documents live in `src/lib/server/data/pages/*.page.json`.
  The features renderer delegates layout to FeatureSection and resolves `brand:`
  icon keys to local light/dark technology marks through the package's icon snippet.
- `ContentPage.svelte` composes the package's `ContentPage` and `Sections`.
  All content is rendered through the ordered `sections` array. A hero is an
  ordinary section and can be moved, replaced or omitted.
  All pages except the homepage use the package's breadcrumbs with a home icon
  and localized parent links derived from the navigation hierarchy.
  Artwork heroes, card grids (topics/projects), nested grids with text
  and panels (about), and structured rich text/panels (privacy/imprint) all use
  built-in renderers. Legal bodies use `bodyLayout: 'narrow'`; addresses and email
  links remain semantic HTML. SvelteKit owns document titles and SEO.
- Cards retain complete descriptions and equal heights within each row. Homepage
  cards use size L and contain images; the whole card links to its destination. Demo images use
  a separate 3:2 media area with `mediaFit: 'contain'`, independent of text height.
- `Header.svelte` supplies items, logo, search and preference controls to
  `Header`. The package owns the mobile menu below 1200px, settings below
  1600px, and `scrollBehavior="fixed"` throughout the application. At XL and above it
  scrolls into its docked position; smaller layouts remain fixed at the viewport top.
  The host wrapper uses `display: contents` so it does not constrain desktop stickiness.
  Its canonical header is 1536px at 2XL.
  Native disclosures and the site's search popover work without JavaScript.
- `PageSectionsTheme.svelte` connects package components to the website theme
  store after mounting. Before hydration and without JavaScript, media follow
  the system preference. `src/app.css` defines the Page Sections website's light/dark
  palette once using `light-dark()` and `color-scheme`, including a no-JavaScript
  system fallback. Semantic aliases share these colors with the site's controls.
  `src/lib/content/page-sections.css` supplies border/selection tokens, anchors the search popover and adapts
  the site's search/preference controls. Satellite wrappers remain unpainted because
  the host button groups already own their borders and corner radii.
  Section backgrounds follow the JSON configuration; hero typography, navigation
  surfaces, responsive widths, spacing, card sizing and heading hierarchy come
  from the package. Site colors and font family are supplied through `PageShell`.
- `Footer.svelte` supplies the package's `Footer` with the site identity, social links
  and localized legal links. Social links open in a new tab; legal links stay in the
  current tab. Footer surfaces use the shared light/dark palette.
- Search, locale routing, preferences and error pages remain application
  responsibilities. Their container uses the package's shared width rules.

`tests/page-sections.e2e.ts` checks all localized pages, single h1/main landmarks,
metadata, legal semantics, mobile overflow and theme-aware package media with and
without JavaScript. Run the production browser suite with `npx playwright test`;
set `BERGJOHANN_TEST_PORT` to use a dedicated preview port.

`npm run build:preview` creates production client/server output for local preview
and browser tests without deployment packaging. `npm run build` remains the
Vercel deployment build. This distinction lets the browser suite run on Windows
without requiring permission to create the Vercel adapter's symlinks.

Every public page has an English and German URL. Examples: /en, /de,
/en/software, /de/modellbau, /en/privacy and /de/datenschutz.

- Shared page structures, media and translated text leaves live in
  `src/lib/server/data/pages/*.page.json`. Add both slugs and both text translations there;
  the page API emits only the requested language plus the alternate slugs.
- UI text, branding and footer destinations come from src/lib/server/data/ui.ts.
- GET /api/pages/privacy?lang=en and GET /api/pages/datenschutz?lang=de return
  the same page in different languages. GET /api/pages?lang=de returns the homepage.
  GET /api/site?lang=de provides UI/navigation; GET /api/search?lang=de&q=Modellbau
  provides localized search results. Unsupported language parameters return 400.
- A URL with an explicit language takes precedence. URLs without a language
  redirect using Accept-Language. The temporary __language=auto query flag lets
  the early browser script apply the first navigator.languages entry or the explicit
  bergjohann-language localStorage preference, then remove the flag. Without
  JavaScript, the server-selected page is fully usable; its canonical URL omits
  the flag. No language cookie is required.
- Language controls are ordinary links with a full document reload. They preserve
  the page identity, query string and (with JavaScript) fragment. Mobile settings,
  navigation and search use native disclosures with shared Popup surfaces. All work without JavaScript.
- Canonical URLs, reciprocal hreflang links and document language are server-rendered.

### Editing JSON page content

Each `*.page.json` file is a complete document for one page, including its stable
`id`, a Lucide `icon` name, localized `slugs`, SEO title/description and an ordered `sections` array. Translated text
uses `{ "en": "English text", "de": "Deutscher Text" }`; shared text stays a string.
Structural values such as `type`, `layout` and `cardSize` are not translated.
The page's `icon` is also shared between languages and used in the main menu and
its submenus. Supported icons are mapped in `NavigationIcon.svelte`.
Use stable page references for internal links. For example, a linked
`introductionContent` paragraph can include this run.

```json
{
	"type": "link",
	"text": "User Experience",
	"href": { "pageId": "blog", "query": "tag=ux&tag=ui" }
}
```

The resolver uses the requested locale, preserves repeated query keys and
checks optional `sectionId` values, including sections inside grids. Existing
English source paths, explicit translations, same-page fragments and external
URLs also work.

To add a page, create `<id>.page.json` and add its ID to `pages/index.json`. This
manifest controls the order of the page collection; it does not control the main
menu, which remains in `src/lib/server/data/navigation.ts`. UI messages and the
demo model catalogue also remain separate from page content.

Run `npm run check:content` after editing. It checks the manifest, unique IDs/slugs,
required translations and all section properties against `PageDocument` and the
installed Page Sections types. It uses in-memory TypeScript files; diagnostics
identify the corresponding `<id>.page.json.ts` document. No generated TypeScript
content files or extra validation dependencies are needed. The check also runs
as part of `npm run check`, `npm run build` and `npm run build:preview`.

### One resolver for live content and preview

`page-store.ts` bundles the ordered JSON pages, posts and tag dictionary into
a server-only `ContentSource`. Provide a complete snapshot to `createContent`
for a different revision. Never replace a shared resolver for one visitor.
`src/lib/server/contracts.test.ts` exercises both inputs.

```ts
import { createContent } from '#lib/server/content.js';
import { localContent } from '#lib/server/page-store.js';

const reader = createContent(localContent);
const article = reader.resolvePage('de', 'blog/spatial-elements-1-0-0');
const preview = reader.resolvePage('de', 'blog/spatial-elements-1-0-0', true);
```

The final argument allows draft lookup only during development. The page API
marks previews private and disables caching. Both responses use the same
localized sections, project references, media, article template and chapter
components. Search, feeds, sitemap, latest posts and recommendations select
published content only. Page Sections extracts searchable text with action
labels, metadata and code. Reading time uses visible editorial text and code
at 200 words per minute.

The build validates the resolved pages and articles in both languages with
`validatePage`. It also checks model definitions, resource revisions, required
decoders, assembled scenes and print targets. Validation is server-side.
Inspect the reported document ID, field path and issue code when a check fails.

Development, CI and Vercel use Node.js 24.x. The `engines.node` range is deliberately
limited to this major version so Vercel does not automatically select a newer
major release. Keep the Vercel project setting and GitHub Actions on Node.js 24.

Validation (Node.js 24.x):

```sh
npm run check
npx vitest run --project server --project client
npm run test:i18n
npm run build
```

The i18n browser suite starts or reuses the development server on port 5173.
On Windows, Vercel packaging may fail with EPERM when the OS does not allow
symlinks; this occurs after successful client/server compilation.

Theme choices follow the operating system until the user selects Light or Dark.
An explicit choice is stored only in sessionStorage (bergjohann-theme) and
synchronized across open same-origin tabs via BroadcastChannel. New tabs request
the latest choice from existing tabs; without an open tab or saved session choice,
the system appearance is used. The former persistent theme setting is discarded.
Language preferences continue to use localStorage.

The favicon source is static/branding/favicon.svg. Regenerate its PNG exports and
multi-resolution ICO fallback with npm run generate:icons (requires Playwright
Chromium; install it with npx playwright install chromium if needed). The exports
include Apple Touch 180px, PWA icons at 192px/512px, and opaque maskable variants
with a protected logo area. static/site.webmanifest links the app icons and starts
at / so the existing language detection remains available.

## Projects and biography content

The homepage links to Software and the two libraries. The Software and Workshop
overviews retain the page IDs `projects` and `workbench` for existing consumers.
The Model making overview uses a CardGrid in `model-making.page.json` with
illustrations in `static/images/model-making/`. Nested pages use the same
page API, for example `/api/pages/software/page-sections?lang=de`.

Edit the biography overview in **`src/lib/server/data/pages/about.page.json`**.
The subpages live in `career.page.json`, `publications.page.json` and
`hobbies.page.json`. The career page starts with the timeline;
the publications page starts with rich text.
Each publication stores its ordered page images in a `mediaText` section with
`media.kind` set to `document`. The English and German versions share the same
page list. Keep the cover first. A preview on the publication page can link to
the publisher, independently of the visible text links.

To reuse a publication in a timeline popup, set the event's `action.href` to
`{ "pageId": "publications", "sectionId": "publication-ix-2013-08-leap-motion" }`.
The content adapter uses this link to look up the publication title and pages. It creates a
compact preview that opens on entry and links back to the section. Explicit
event images and media take precedence.

The section with `id: "journey"` contains `categories[].events[]`. Every event
has a stable ID, a `point` date or `period` start/end, and translated title and
description. Optional `image`, Lucide `icon`, `tags` and `action` add details.
The timeline renderer in `src/lib/components/content/Timeline.svelte` resolves the
site's icon keys, including `school` and `university`, through the package's
`eventIcon` snippet. Add further Lucide imports to its registry when introducing
new keys; unknown keys fall back to the category icon, then `layers`.
Dates use `YYYY`, `YYYY-MM` or `YYYY-MM-DD`; an omitted period end means ongoing.
Keep `start`/`end` in sync with the range you want to show, or remove them for
automatic bounds. Remove or update `referenceDate` when adding ongoing events.
Set `direction` to `ascending` or `descending` to choose chronological order.

The author-maintained biography now includes work, projects, publications and
education/certifications. It uses a full-width stage, an axis above the events
and localized zoom, category, event and close labels.
Keep these personal details and translations in the JSON document.
References use feature size M, centered copy and linked icon circles.

Project artwork and technology marks are hosted locally under
`static/images/projects/` and `static/images/technology/`; their NOTICE files
record provenance. No remote image request is required.

## Package integration and upgrades

The toolchain uses SvelteKit 3.5, Svelte 5.63, Vite 8.4, Storybook 11,
Vitest 5.1 and Playwright 1.66. TypeScript stays on the 6.0 line because
`typescript-eslint` 8.77 requires TypeScript below 6.1.
Node 24 remains the deployment runtime.

SvelteKit 3 uses package subpath imports (`#lib/*`), `$app/tsconfig`,
`AssetPath`, and the exported `defineParams` map in `src/params.ts`.
Parameter definitions return the accepted value or `undefined`, not booleans.

Button groups, tooltips, popups, action buttons, suggestion chips, cards, sections,
header and footer come from `@page-sections/svelte`. The remaining wrappers own
site behavior: API search, persisted preferences, locale URLs and branding.
Lucide replaces Feather for interface icons. The package owns hover effects,
motion, reduced-motion behavior and popup dismissal on scroll.

`PageSectionsTheme.svelte` supplies request-local labels through
`PageSectionsProvider`. `SpatialLayout.svelte` supplies the controls and
assembly vocabulary to `BrandStageShell`. Pass the current language and
localized home link to both page types. Test the raw German and English HTML
concurrently in `tests/framework.e2e.ts`. Avoid post-render label changes.
The page key isolates registrations during client navigation between articles
that reuse the same section IDs.
