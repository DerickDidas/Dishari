# Dishari: Dream of New Earth

The website for **Dishari** (established 2001), a nonprofit, nonpolitical organisation in
Noakhali, Bangladesh. Dishari provides shelter, education, healthcare, legal aid and training
for abandoned children, vulnerable women and elderly women.

Built with **Marko Run** and server-rendered on Vercel. Organisation, service, project and
training data lives in [`src/content.json`](src/content.json); the site has no database, user
accounts or forms.

- **Marko templates** use the `.marko` extension.
- **Responsive and accessible:** semantic HTML, keyboard focus, reduced-motion support and
  layouts audited from 320 to 1440 pixels.
- **Light and dark themes:** follows the visitor's OS by default, with a day/night switch.
- **Progressive enhancement:** the main content works without JavaScript; same-origin scripts
  add the navigation, theme and hero interactions. The theme bootstrap runs before first paint.
- **Secure by default:** same-origin CSP and security headers, no third-party fonts, scripts or
  CDNs.

## Quick start

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>. Marko Run and Vite reload the browser as you save `.marko`, data
and CSS files.

## Checks

```bash
npm run format
npm run check
npm test
```

`npm run format` formats Marko, build tooling, docs and CI configuration. `npm run check` checks formatting
and builds the production Vercel output. `npm test` checks the content data and required image
assets. CI also serves the production output with its configured security headers and runs the
theme and responsive browser checks in headless Chrome. For local visual or CSS checks, run them
against a dev server (Node 22+, no additional npm packages):

```bash
node tools/responsive-audit.mjs /path/to/chrome http://127.0.0.1:3000/ /tmp/dishari-shots
node tools/theme-test.mjs /path/to/chrome http://127.0.0.1:3000/
```

## Contributing

Work on a branch and open a pull request into `master`; the maintainer reviews and merges it.
**Never push to `master`.** See the open [GitHub issues](https://github.com/YouthNotion/Dishari/issues)
for agreed work. If your task has no issue, agree on one before starting.

```bash
git switch master && git pull
git switch -c feat/123-short-description
```

Use Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `ci:`, `build:`, `chore:`,
`refactor:`, `style:`). Keep a commit focused, with a subject and a body that explains what
changed and why. Do not merge your own pull request.

## Editing site content

| To change…                               | Edit                                                          |
| ---------------------------------------- | ------------------------------------------------------------- |
| Contact details, mission, hero phrases   | `site` in `src/content.json`                                  |
| Services, projects, training programmes  | `serviceAreas`, `projects`, `trainings` in `src/content.json` |
| Page structure                           | `src/routes/+page.marko`                                      |
| Navigation, theme switch and hero motion | `public/js/site.js`                                           |
| Document, metadata, header and footer    | `src/routes/+layout.marko`                                    |
| Icons                                    | `src/tags/icon.marko`                                         |
| Styles and colour tokens                 | `public/css/site.css`                                         |
| Theme bootstrap                          | `public/js/theme-init.js`                                     |
| Images and favicons                      | `public/img/` and `public/`                                   |

Colours in `site.css` are semantic `light-dark()` tokens. Use or add tokens rather than
hard-coding component colours. Keep the day/night switch's illustrative colours as its existing
exception. The logo is the original full mark and wordmark; do not recolour, crop or redraw it.

## Vercel deployment

The `@marko/run-adapter-vercel` package is installed and auto-discovered. Root `vercel.json`
selects Vercel's “Other” preset and runs `npm run build`, overriding any old framework preset in
the project settings. The build creates a Vercel Build Output API deployment in `.vercel/output`,
including a Node.js server function for Marko Run routes and CDN assets. No output-directory
override or Vercel CLI deployment is needed. Vercel's Git integration can continue deploying
reviewed branches as previews and `master` as production.

The canonical URL and Open Graph image point to `https://dishari.orgs.bd/`. Vercel supplies HTTPS;
the generated Build Output routes apply security headers to page and asset responses, including
404s. Keep secrets out of the repository; this site currently needs no environment variables.

## Domain email

The public contact address is `info@dishari.orgs.bd`, configured in `src/content.json`.
For the Zoho Mail DNS setup, the five-record limit, provider changes and end-to-end mail checks,
see [`docs/email-setup.md`](docs/email-setup.md).

## Project layout

```text
src/
  content.json           all site copy and contact details
  routes/
    +layout.marko        document, metadata, header and footer
    +page.marko          home page
    +404.marko           not-found response
    +500.marko           server-error response
    healthz+handler.js   uptime-check endpoint
  tags/
    icon.marko           reusable inline SVG icons
public/
  css/                   site.css and no-JavaScript fallback
  img/                   logo, photographs, icons and link preview
  js/                    theme bootstrap and CSP-safe progressive enhancements
  favicon.ico, robots.txt
tools/                   image generator, browser audits and Vercel headers setup
.github/workflows/       Node/Marko CI
```

The committed `public/img/social-preview.png` is served as-is; the build and CI do not regenerate
it. If its wording or layout needs to change, run `npm run image:generate`. The generator is a
Node.js utility powered by Sharp.
