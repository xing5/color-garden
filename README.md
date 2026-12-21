# Color Garden

[Play Color Garden](https://play.xingwu.me/color-garden) · [All games](https://play.xingwu.me/)

A color playground for little hands. Tap one paint friend for each scoop. Try two blues and one green, tap **Mix it!**, then add a tiny drop of black. Tap the little **Before** friend to see the two shades side by side. Undo brings the first shade back.

## Play

[Play Color Garden online](https://play.xingwu.me/color-garden) in a recent browser.

For offline play, open [index.html](index.html) on GitHub, choose **Download raw file**, then open the saved file in your browser. It includes the entire game, illustrations, typeface, and sounds.

- **Just mix** keeps the bowl between experiments. Add as many scoops as you like. Eight drops equal one scoop. Tap any ingredient to remove it, or use Undo to reverse a change, even after emptying the bowl. Tap the big paint friend for a plain swatch.
- **My garden** keeps each new shade you plant and remembers its recipe. A flower can lend one scoop or drop to another mixture without disappearing. You can also reopen its full recipe or paint with it.
- **Painting studio** has eight tap-to-fill pictures. Use a garden flower or mix a new paint without disturbing the Just mix bowl. Undo, redo, and clear are available. **All done!** lets you save a 1800 × 1440 PNG.
- **Photo match** works with a photo, a local picture, or the built-in rocket. Choose one of up to six suggested colors, or tap a spot in the picture. Compare it with your own mix. The lightbulb suggests a next step. Close matches count.
- **Grow flowers** has 24 original targets across Explorer, Wizard, and Master. Make five flowers with two, three, or four scoops per flower. The first hint gives a clue. The second shows a recipe. Other matching recipes work too.

The eight original paints and all 247 shades from the original two-to-four-scoop recipes are preserved. Extra bright paints and rainbow hues are available under **More colors**. Mixing is a playful approximation. Real paints, lighting, cameras, and screens can produce different shades.

The speaker switches sound on and off. Spoken prompts use the voices available in the browser. The game respects reduced motion. Use Tab and Enter or Space to play with a keyboard, and Escape to close a dialog.

## Pictures and privacy

Photos are processed in memory on the device. The game discards the photo when you leave Photo match or start a new photo. It never saves a photo to browser storage or uploads it. If you plant a color, only the paint recipe goes into the garden. Your phone’s own camera app may keep a copy of a photo it takes.

The browser keeps the garden, Just mix bowl, drawings, and sound preference locally. Use the same browser, device, and address to return to them. Private browsing, clearing site data, or opening a different copy can leave you with an empty garden. If saving is unavailable, play continues in the current tab. Export any pictures you want to keep.

Use a grown-up’s help with the camera. On phones, **Take a photo** uses the device’s photo picker with a camera preference. A desktop live preview needs a compatible browser and camera permission, usually over HTTPS or localhost. The game asks for video only. **Choose a photo** and **Try a picture** work without live camera access.

## Run and edit

No installation is needed to play. For a consistent local browser address, run `node serve.mjs` and open [the local game](http://127.0.0.1:8787/). The preview serves only the game file on this computer.

Edit files in [src](src/). Use a current Node.js release to rebuild and check the standalone copy.

```sh
node build.mjs
node build.mjs --check
node --test tests/colors.test.cjs
```

The optional [browser checks](tests/browser.cjs) use Playwright and Chromium. They create sample pictures and use a simulated camera. With Playwright available, run `node --test tests/browser.cjs`. Set `BROWSER_PATH` to select a Chromium executable, or `GAME_URL` to test a running local preview instead of the standalone file.

The standalone game needs only the generated `index.html`. The bundled Fredoka font includes its [SIL Open Font License](src/fonts/OFL.txt).

## Cloudflare Pages

The shared play site has a game picker at `/` and Color Garden at `/color-garden`. The standalone game at the repository root still works on GitHub Pages.

```sh
node build.mjs --check
node pages/build.mjs
npx wrangler pages dev dist
```

The Cloudflare Pages project `xingwu-play` uses direct uploads. Pushing to GitHub updates the original GitHub Pages site. To publish the tested catalog on `play.xingwu.me`, run the following from the repository root after signing in to Wrangler.

```sh
node build.mjs --check && node pages/build.mjs
npx wrangler pages deploy dist --project-name xingwu-play --branch main
```

Each deployment replaces the full site, so include the complete catalog. Keep `no-transform` in [the Pages headers](pages/_headers) to prevent Cloudflare from inserting analytics scripts. The game uses its own storage prefix. A different hostname starts a separate collection.

Add another standalone HTML game by putting its file in the repository, adding an SVG cover to `pages/covers/`, and adding an entry to [pages/games.json](pages/games.json). The game path is relative to the repository root, the cover is relative to `pages/`, and the slug becomes the public path. Give each game a unique browser storage prefix. Rebuild to generate the picker, the game files and the redirects.
