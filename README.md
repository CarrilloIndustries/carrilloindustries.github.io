# carrilloindustries.com

The source of [carrilloindustries.com](https://carrilloindustries.com), the Carrillo Industries portfolio
page, served by GitHub Pages from this repository's `main` branch.

- `index.html`: the splash page. It shows only the two services: electrical engineering and
  website design. Plain HTML and CSS, with no build step; edit it and push.
- `engineering/index.html`: Cameron Carrillo's page as a senior electrical engineer, laid out like a component
  datasheet. It has no revision marks: the site's history lives in this repository.
- `engineering/img/`: the board pictures, as WebP. They're rendered from each board's fabrication
  Gerbers (copper only, no silkscreen) and 3D model by the scripts in
  `C:\Software Projects\CarrilloIndustries\board-renders`, which stay outside this public repo.
- `assets/splash-fx.js`: the animated backgrounds behind the splash page's two service cards.
- `assets/`: favicon, share image (shown in link previews) and the WPF template screenshot.
- `CNAME`: GitHub Pages' record of the custom domain, used until the site moves to Cloudflare.
- `build.py`: builds the site into `dist/` for Cloudflare Pages (see Publishing).
- `404.html`: the page-not-found page, for the whole site.

The splash page links to `/engineering/` and to `/web/`, the web design site, which lives in the
separate `CarrilloIndustries/web` repository.

## Publishing

The site is hosted on Cloudflare Pages, project `carrilloindustries`, and has a dev site for trying
changes before they go live. `build.py` builds it into `dist/` from this folder and from the web repo's
`main` branch (served at /web/), leaving out each repo's `.pagesignore` list (`VERSION`,
`CHANGELOG.md`, the READMEs). Run these from this folder:

1. Try a change on the dev site, https://dev.carrilloindustries.pages.dev. It is behind a Cloudflare
   Access login and tells search engines not to index it.

   ```bash
   python build.py
   npx --yes wrangler@4.30.0 pages deploy dist --project-name carrilloindustries --branch dev --commit-dirty=true
   ```

2. Once Cameron approves it, commit and push, then publish the live build:

   ```bash
   python build.py --live
   npx --yes wrangler@4.30.0 pages deploy dist --project-name carrilloindustries --branch main
   ```

Until carrilloindustries.com is moved to the Cloudflare project, GitHub Pages still serves it from this
repo's `main` branch, so a push there goes live.

Every push still bumps `VERSION` and adds a `CHANGELOG.md` entry. Neither shows on the site.
