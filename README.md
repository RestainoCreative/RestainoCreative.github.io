# Justin Restaino — Portfolio

Personal portfolio site for Justin Restaino — Creative Director, Brand + Technology.

Live: https://justinrestaino.com/

## Pages
- `/` — home: showreel, numbers, intro, selected work grid, clients
- `/project/<slug>/` — case studies (one per `content/projects/*.json`)
- `/about/` — bio, what I do, experience, awards
- `/explorations/` — Creative Explorations, the video store and tape collection
- `/explorations/notes/<slug>/` — the project story, playback and gallery
- `/work`, `/work.html`, `/project.html?p=` — redirect to the work grid or the case page

## How it works
- Content lives in `content/*.json`, edited in Pages CMS (`.pages.yml`).
- `site.js` turns that JSON into page HTML. `scripts/build.mjs` uses it to write every page fully rendered
  (fast, readable without JavaScript, correct link previews). In the browser, `site.js` re-renders a page
  if its JSON changed after the last build, so CMS edits show up without rebuilding.
- `scripts/dupes.py` finds repeated photos in a case (same picture saved twice) so each shows once.
- Styles: `site.css`.

## Add a Creative Exploration
Open **Creative Explorations** in Pages CMS and add an item to **Experiments**. Use a short, unique link name in lowercase with hyphens. The list order sets the order on the counter, the tape numbers and the next project. A wide photo with the subject near the center works best. The same cover appears on the phone layout.

Write one short paragraph for each of **What**, **How** and **Result**. The three answers live in `description`, `how` and `result` in `content/explorations.json`. Film, duration, music, external links and gallery images are optional. For a web game, put its files under `/explorations/<name>/`. Fill in **Playable game path** with that local path and **Game size** with the initial transfer size.

Selecting a tape opens its notes. The separate buttons play a game or film directly. On the shelf, use the left and right arrow keys to choose a tape and Enter to open it. On a notes page, the arrows browse the photos. Escape closes the current viewer or returns to the shelf.

Run `./build.sh` and commit the generated pages to give each tape its own address, such as `/explorations/notes/castle-ravenloft/`, and link preview. Between builds, new CMS entries use `/explorations/#<name>`. Old links in this format still work. A regular build leaves `/explorations/castle-ravenloft/` and its game assets alone.

The main portfolio loads `explorations.mjs` on demand. It handles navigation, audio, films and galleries. `fetch.mjs` draws the dog. `tape-art.mjs` supplies the lettering and illustrations, and `explorations.css` lays out the tapes and notes. Direct links and reduced motion skip the entrance. Visitors can still use ordinary links and play the media without JavaScript.


### Updating WITHIN
[The North Face study](https://justinrestaino.com/project/within/) and [its tape](https://justinrestaino.com/explorations/notes/within/) launch the same [interactive build](https://justinrestaino.com/within/). The player has its own GitHub Pages project in [RestainoCreative/within](https://github.com/RestainoCreative/within). Its assets load only after a visitor launches it. The local portfolio server alone does not serve that path.

For an updated player, publish the contents of the Northface web build to that project with relative asset URLs, its credits and license, the independent proof of concept label, and the existing .nojekyll file. Keep the portfolio links at `/within/`. In Pages CMS, the case uses **Interactive experience** and the tape uses **Project link**. Shared images live in `media/within/`.

### Updating Castle Ravenloft
The playable site lives at `/explorations/castle-ravenloft/`. Regular portfolio builds keep the compiled game intact. To update it from an existing Ravenloft v3 checkout with dependencies installed and a matching `dist` build, run these commands from the portfolio root with Node 22, ffmpeg and cwebp available.

```bash
node scripts/ravenloft/mesh.mjs "$GAME_ROOT"
node scripts/ravenloft/media.mjs "$GAME_ROOT"
node scripts/ravenloft/bundle.mjs "$GAME_ROOT"
./build.sh
```

The first step checks the re-encoded 3D data against every original vertex. The second prepares web textures, lighting and notices. The last bundles the game with the streaming loader, progress display and links back to the collection. When replacing the castle mesh, retire any old `hall-*.bin` files absent from `assets/scene/halls.json`. Check the site size before publishing.

## Build + preview
```bash
./build.sh                       # runs the tests, then writes all pages
python3 -m http.server 8123      # then open http://localhost:8123/
```
Re-run `./build.sh` after editing the site scripts, styles or content, and commit the regenerated `.html` files.
