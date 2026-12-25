# ctf-quick-reference

One-page CTF cheat sheet, live at https://ctf.mauriceb.nl. Plain HTML, CSS and JavaScript, no build step.

- Give a card a level with `data-belt="white|orange|black"`. Cards without one are always shown.
- Write `{{TARGET}}` or `{{LHOST}}` in a `command-block` to have it follow the fields at the top of the page.
- On every release, raise the `?v=` numbers in `index.html` and `VERSION` in `sw.js` together, so browsers do not mix old and new files.
- `sw.js` keeps an offline copy. Add any new file the page needs to `FILES` in there.
- Deployed files: `index.html`, `index.css`, `index.js`, `sw.js`.
