# Justin Restaino — Portfolio

Personal portfolio site for Justin Restaino — Creative Director, Brand + Technology.

Live: https://justinrestaino.com/

## Pages
- `/` — home: showreel, numbers, intro, selected work grid, clients
- `/project/<slug>/` — case studies (one per `content/projects/*.json`)
- `/about/` — bio, what I do, experience, awards
- `/explorations/` — Creative Explorations, with a direct link for each project
- `/work`, `/work.html`, `/project.html?p=` — redirect to the work grid or the case page

## How it works
- Content lives in `content/*.json`, edited in Pages CMS (`.pages.yml`).
- `site.js` turns that JSON into page HTML. `scripts/build.mjs` uses it to write every page fully rendered
  (fast, readable without JavaScript, correct link previews). In the browser, `site.js` re-renders a page
  if its JSON changed after the last build, so CMS edits show up without rebuilding.
- `scripts/dupes.py` finds repeated photos in a case (same picture saved twice) so each shows once.
- Styles: `site.css`.

## Add a Creative Exploration
In Pages CMS, open **Creative Explorations** and add an item to **Experiments**. The first item appears by default. Use a short, unique link name such as `castle-ravenloft` for the share link `/explorations/#castle-ravenloft`. Choose a wide image with the subject near the center for the tape label. Film, music, external links and gallery images are optional. The list lives in `content/explorations.json`, independent of Selected Work.

The second project enables arrows, swiping on the tape and keyboard navigation. For an interactive release, add the game files under `/explorations/<name>/`, enter that path in **Playable game path**, and include the expected initial transfer in **Game size**. The tape launches the game. Its film and images stay under **Film & gallery**. Without a game, the tape opens the project details.

The portfolio loads `explorations.mjs` on demand. It handles navigation, opt-in sound and the gallery. `fetch.mjs` draws the dog and VHS tape using Canvas 2D. The styles live in `explorations.css`. Direct links and reduced motion open on the finished poster. Without canvas the same links work as a plain page.

### Updating Castle Ravenloft
The playable site lives at `/explorations/castle-ravenloft/`. Regular portfolio builds keep the compiled game intact. To update it from an existing Ravenloft v3 checkout with dependencies installed and a matching `dist` build, run these commands from the portfolio root with Node 22, ffmpeg and cwebp available.

```bash
node scripts/ravenloft/mesh.mjs "$GAME_ROOT"
node scripts/ravenloft/media.mjs "$GAME_ROOT"
node scripts/ravenloft/bundle.mjs "$GAME_ROOT"
./build.sh
```

The first step checks the re-encoded 3D data against every original vertex. The second prepares web textures, lighting and notices. The last bundles the game with the streaming loader, progress display and links back to the collection. When replacing the castle mesh, retire any old `hall-*.bin` files absent from `assets/scene/halls.json`. Check the site size before publishing.

Use the mobile-enabled Ravenloft checkout for the final step. Run `npm run build` in that checkout first. The portfolio uses the same castle files for both screen sizes. The decoding worker simplifies each section on phones using the shared phone mesh routine. The bundle step copies the smaller window and surface maps and their visibility data. Leave the large offline mobile castle file in the source project.

## Build + preview
```bash
./build.sh                       # runs the tests, then writes all pages
python3 -m http.server 8123      # then open http://localhost:8123/
```
Re-run `./build.sh` after editing the site scripts, styles or content, and commit the regenerated `.html` files.
