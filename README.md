# carrilloindustries.com

The source of [carrilloindustries.com](https://carrilloindustries.com), the Carrillo Industries portfolio
page, served by GitHub Pages from this repository's `main` branch.

- `index.html`: the splash page. It shows only the two services: electronics engineering and
  website design. Plain HTML and CSS, with no build step; edit it and push.
- `engineering/index.html`: the electronics engineering page, laid out like a component datasheet.
- `assets/splash-fx.js`: the animated backgrounds behind the splash page's two service cards.
- `assets/`: favicon, share image (shown in link previews) and the WPF template screenshot.
- `CNAME`: tells GitHub Pages to serve the site at carrilloindustries.com.

The splash page links to `/engineering/` and to `/web/`, the web design site, which lives in the
separate `CarrilloIndustries/web` repository.

When the engineering page changes, bump its revision letter and add a line to its revision history table. Every push
also bumps `VERSION` and adds a `CHANGELOG.md` entry.
