# Justin Restaino — Portfolio

Personal portfolio site for Justin Restaino — Creative Director, Brand + Technology.

Live: https://justinrestaino.com/

## Pages
- `/` — home: showreel, numbers, intro, selected work grid, clients
- `/project/<slug>/` — case studies (one per `content/projects/*.json`)
- `/about/` — bio, what I do, experience, awards
- `/work`, `/work.html`, `/project.html?p=` — redirect to the work grid or the case page

## How it works
- Content lives in `content/*.json`, edited in Pages CMS (`.pages.yml`).
- `site.js` turns that JSON into page HTML. `scripts/build.mjs` uses it to write every page fully rendered
  (fast, readable without JavaScript, correct link previews). In the browser, `site.js` re-renders a page
  if its JSON changed after the last build, so CMS edits show up without rebuilding.
- `scripts/dupes.py` finds repeated photos in a case (same picture saved twice) so each shows once.
- Styles: `site.css`.

## Build + preview
```bash
./build.sh                       # runs the tests, then writes all pages
python3 -m http.server 8123      # then open http://localhost:8123/
```
Re-run `./build.sh` after editing `site.js`, `site.css` or content, and commit the regenerated `.html` files.
