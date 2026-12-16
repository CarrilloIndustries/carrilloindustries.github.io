# Changelog

All notable changes to carrilloindustries.com are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/), and the project adheres to
[Semantic Versioning](https://semver.org/). One entry is added on every push, and the
version is bumped to match. None of this shows on the site: the Pages workflow leaves this file
out, and the pages carry no revision marks.

## [1.6.0] - 2026-12-15

### Added
- An FPGA design section on the engineering page, section 6: the SystemVerilog SPI engine Cameron
  wrote for Avery Bio's synthesis platform. It has a block diagram from the desktop to the test chip
  (Figure 10), a specifications table, and a timing diagram of one frame (Figure 11), all drawn in
  the page's own SVG. The test chip's code name and internal signal names are left out.

### Changed
- The title, introduction, features, tools and applications name the FPGA work, and the page
  links to the new section. Desktop software and Design notes become sections 7 and 8, and the
  desktop app screenshot becomes Figure 12.
- The home page's engineering card and description mention FPGA logic.

## [1.5.0] - 2026-12-15

### Changed
- The engineering page presents Cameron Carrillo as a senior electrical engineer. The document
  strip names the engineer and the title, the title block leads with high-speed boards and the
  UCLA, Boeing Phantom Works and L3Harris background, and the features open with high-speed
  layout. Tools get their own section.
- The home page's engineering card reads "Electrical engineering services", with the title and
  high-speed layout first. The page description matches.
- The projects table gives way to a Desktop software section showing the WPF app template.

### Removed
- Every revision mark: the engineering page's revision letter and date, its revision history
  section, the "Rev C" in its footer, and the version tag on the animation script's link.
- The engineering page's document number, CI-0001.

### Added
- `build.py` builds the site for Cloudflare Pages, project `carrilloindustries`, from this repo and
  the web repo's `main` branch. It leaves out each repo's own records (`.pagesignore`): `VERSION`,
  `CHANGELOG.md` and the READMEs stay in the repos but off the site. A dev build goes to the dev
  site, behind a login; a live build goes to carrilloindustries.com.
- A page-not-found page, `404.html`.
- `TODO.md`, ideas saved for later. It stays off the site.
- Board layouts: a large picture of the Avery control board under the title, and a Board layouts
  section with close-ups of five boards and 3D views of two. They are rendered from each board's
  fabrication files and 3D model, copper only, with no silkscreen or part numbers.
- A mention of the current role, at Avery Bio.

## [1.4.2] - 2026-12-01

### Changed
- The website card's contour lines are brighter, so they show as clearly as on the
  /web/ hero once the card's text-side dimming is applied.

## [1.4.1] - 2026-12-01

### Changed
- The website card's contour lines now match the /web/ hero: the same large, slow,
  faint waves, measured against the hero's height instead of the smaller card, so they
  no longer look squeezed and busy.
- The animation script's link carries its version, so browsers fetch the new one
  instead of a cached copy.

## [1.4.0] - 2026-12-01

### Changed
- The engineering card is now dark slate with a Carrillo Industries green border, green
  circuit traces, green accents and a green button.
- The website card's animation is now the wavy topographic contour lines from the web
  design site's hero (WebGL), in its orange. The lines drift slowly and bend toward the
  pointer. Without WebGL the card keeps its plain grid.

### Removed
- The grid-packet animation on the website card.

## [1.3.0] - 2026-12-01

### Added
- Animated backgrounds behind the two service cards (`assets/splash-fx.js`, canvas):
  circuit-board traces with signal pulses on the engineering card, and orange data packets
  travelling the grid on the website card. The animation is dimmed under the text, and
  visitors who ask for reduced motion see a still frame instead.

## [1.2.1] - 2026-12-01

### Changed
- Each service card on the home page now has its own brand colors: Electronics
  engineering in the Carrillo Industries green, Website design in the web design
  site's navy and orange, with its grid background. The colors stay the same in light
  and dark mode.
- The website card's bullet list no longer drifts down when its intro is short.

## [1.2.0] - 2026-12-01

### Changed
- The home page is now only a choice of two services: Electronics engineering services
  and Website design services, each a large clickable card, with the logo above and the
  contact email below.
- The engineering datasheet moved to `/engineering/` as Revision C, with links back to
  all services and an email link for engineering projects. Its asset paths, canonical
  URL and title were updated for the new address.

## [1.1.0] - 2026-12-01

### Added
- Revision B of the page: a service selector at the top with two options, Electronics
  engineering services and Website design services (full stack, payments and checkout).
  The engineering option jumps to the datasheet sections below; the website option links
  to the web design page at `/web/`.
- A contact email in the footer.
- `VERSION` and this changelog.

### Changed
- The title, intro and page description cover both services, not only embedded work.

## [1.0.0] - 2026-10-04

### Added
- Revision A: the portfolio page laid out as a component datasheet.
