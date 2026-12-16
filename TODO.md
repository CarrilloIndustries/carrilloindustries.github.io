# To do

Ideas for carrilloindustries.com, saved for another day. Newest first. This file stays in the repo
and off the site (`.pagesignore`).

## An interactive system diagram

Added 2026-12-15. Cameron asked for "an animation showing a system, something that is clickable and it can
show what everything is doing". He wants it saved for another day.

- An animated diagram of a complete instrument on the engineering page, with signals and data visibly
  moving between the blocks:
  - the sensors and their analog front ends;
  - the converters;
  - the processor or FPGA;
  - power;
  - the USB link;
  - the desktop software.
- Clicking or tapping any block shows what it does, its key parts and numbers, and a link to the matching
  board picture, firmware or software on the page.
- It could replace Figure 9, the design-loop block diagram, or grow out of it.
- Built from plain SVG and a little JavaScript, in the site's colors. It must work on a phone and by
  keyboard, and hold still for visitors who turn motion off.
- Try it on the dev site first, like every change.
