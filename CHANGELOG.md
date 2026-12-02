# Changelog

All notable changes to carrilloindustries.com are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/), and the project adheres to
[Semantic Versioning](https://semver.org/). One entry is added on every push, and the
version is bumped to match. The page's own revision letter (Rev A, Rev B, ...) is bumped
alongside it.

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
