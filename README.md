[![Platform](https://img.shields.io/badge/Platform-Static%20site-7F77DD?style=flat)](https://github.com/Syzygy-Hub/Syzygy-Hub.github.io) [![License](https://img.shields.io/badge/License-MIT-green?style=flat)](LICENSE) [![CI](https://img.shields.io/github/actions/workflow/status/Syzygy-Hub/Syzygy-Hub.github.io/pages.yml?label=ci&style=flat)](https://github.com/Syzygy-Hub/Syzygy-Hub.github.io/actions/workflows/pages.yml) [![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FSyzygy-Hub%2F.github%2Fmain%2Fecosystem%2Ffeed.json&query=%24.layers%5B0%5D.platforms%5B0%5D.repos%5B0%5D.version&label=version&color=D85A30)](https://raw.githubusercontent.com/Syzygy-Hub/.github/main/ecosystem/feed.json)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Syzygy-Hub/.github/main/brand/assets/banners/syzygy-banner-dark-1200.png">
  <img src="https://raw.githubusercontent.com/Syzygy-Hub/.github/main/brand/assets/banners/syzygy-banner-light-1200.png" alt="Syzygy" width="600">
</picture>

# Syzygy Website

The website for the Syzygy ecosystem: what Syzygy is, its six layers, the repositories behind each layer on each platform, the example apps, and the release status.

## What the site contains

- **Home:** the intro, then one scene per layer. Three rings drawn with WebGL (`assets/align.js`) move and realign as you scroll, and end in an eclipse.
- **Layers:** an index, and one page per layer with its package for each platform: version, install line, CI status, API, source and changes.
- **Start:** one page per platform, from an empty folder to your own app, and how to run the example app.
- **API:** the public API of all 20 libraries, with search.
- **Docs:** the guides, the upgrade note from the Hub, the migration guide from 3.0.0 to 3.5.0, and links to the Hub's standards.
- **Examples, repositories and release status:** versions and CI status for everything in the feed.

The site is static and works without JavaScript or WebGL. The intro plays to the end on the first visit and on every refresh. The intro and movement are off when the reader prefers reduced motion.

## Where the data comes from

Versions, repositories and layer purposes are read at build time and never typed into a page. Written copy is in `scripts/lib/content.mjs`.

| Source | URL | Used for |
|---|---|---|
| Ecosystem feed | `https://raw.githubusercontent.com/Syzygy-Hub/.github/main/ecosystem/feed.json` | Layers, platforms, repositories, versions, types, statuses, dependency constraints and links |
| Feed schema | `https://raw.githubusercontent.com/Syzygy-Hub/.github/main/engineering/schema/ecosystem-feed.schema.json` | Validating the feed before anything is built |
| Hub architecture doc | `https://raw.githubusercontent.com/Syzygy-Hub/.github/main/engineering/architecture/syzygy-ecosystem.md` | The purpose text of each layer (the line starting `- **Role**:` under each layer heading) |
| Hub upgrade note | `https://raw.githubusercontent.com/Syzygy-Hub/.github/main/docs/upgrade-3.5.7.md` | The upgrade page |
| Example manifests | `https://raw.githubusercontent.com/Syzygy-Hub/syzygy-example-{platform}/main/syzygy.yml` | Example version, description and what each demonstrates |

Two sources are committed in this repository, because they come from the released source code:

| Folder | Contents |
|---|---|
| `data/api` | The public API of each library, written by `scripts/extract-api.mjs` |
| `data/changes` | The 3.5.0 section of each repository's `CHANGELOG.md`, shown in the migration guide |

After a library release, update the API data from local checkouts and commit it. The build prints a warning when it is older than the feed:

```sh
node scripts/extract-api.mjs /path/to/Syzygy
```

The example repository names are built from the platform values in the feed. The examples are not listed in the feed itself.

The Docs page lists nine Hub document paths, and the build checks that each exists before it writes any page. The brand banner and icons come from the Hub's `brand/assets` folder through raw URLs.

The build fails, and writes nothing, when:

- the feed, its schema, the architecture doc or the upgrade note cannot be fetched;
- the feed does not match the schema;
- a layer has no purpose text in the architecture doc;
- an example manifest cannot be fetched or has no version;
- a Docs path does not exist in the Hub.

## How it builds

The build is a single Node script, `scripts/build.mjs`, with no dependencies. It validates the feed against the schema, generates the HTML pages, search index, sitemap and robots file, and copies `assets/` into `dist/`. The output is git-ignored.

Requires Node 22 or later.

```sh
node scripts/build.mjs
```

To preview the output, serve `dist/` with any static server, for example `npx serve dist`.

To build against a local copy of the Hub, serve it and pass its address: `HUB_RAW=http://127.0.0.1:8000/ node scripts/build.mjs`.

To check the failure paths without changing the real feed, point the build at other sources:

```sh
FEED_URL=http://127.0.0.1:9/feed.json node scripts/build.mjs        # fails: feed unreachable
FEED_URL=<a feed copy with a required field removed> node scripts/build.mjs   # fails: invalid feed
ARCH_URL=<an architecture doc copy missing one layer's Role> node scripts/build.mjs   # fails: no purpose text
```

## How updates reach the site

The workflow `.github/workflows/pages.yml` builds the site and deploys it to GitHub Pages. It runs on:

- a push to `main`;
- a manual run (`workflow_dispatch`);
- a `repository_dispatch` with the event type `ecosystem-updated` (a feed update) or `syzygy-release` (a release workflow);
- a daily schedule, so the site picks up any feed change within a day.

Each run reads the live feed, the architecture doc and the example manifests, so the site always reflects the published state of the Hub and the examples.

## Repository layout

```
scripts/build.mjs        build entry point
scripts/extract-api.mjs  reads the public API of the libraries into data/api
scripts/lib/             feed validator, manifest reader, page structure, written copy, Markdown
templates/layout.html    page shell: head, header, navigation, footer
data/                    API reference and 3.5.0 changes, from the released source
assets/site.css          both moods: the home scenes and the reading pages (light and dark)
assets/site.js           intro, scroll scenes, menu, tabs, search
assets/align.js          the three rings (WebGL)
assets/og.jpg            social preview image
.github/workflows/       Pages build and deploy
dist/                    generated site (not committed)
```

## Repository settings

In the repository settings, set **Pages > Build and deployment > Source** to **GitHub Actions**. The workflow deploys with the GitHub Pages artifact action and will not publish until that setting is made.

## Licence

Licensed under the MIT licence. See [LICENSE](LICENSE).
