# World 2027

A personal life dashboard for the year, shown over a live 3D forest. Plain HTML, CSS and JavaScript: no build step, no dependencies, no accounts.

Entries are saved only on the device you use, in the browser's own database. They are never uploaded and are not in this repository.

## Put it on an Android phone

1. Open the GitHub Pages address in Chrome.
2. Tap the three-dot menu, then **Add to Home screen** or **Install app**.
3. Open it once from the new icon. After that it works offline.

## Move entries in

1. In the old version, go to **Settings** and tap **Copy backup**.
2. Here, go to **Settings**, tap **Restore a backup**, paste, and confirm.

Restoring adds to what is already here. An entry with the same id is replaced by the one in the backup.

Save a backup file now and then. Clearing Chrome's data for this site also clears the entries.

## Run it on a computer

    python3 -m http.server 8000

Then open http://localhost:8000. Opening `index.html` straight from a folder does not work offline and may not save.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page, its styles and the start-up code |
| `data.js`, `life.js` | The sums: progress, XP, streaks, reading a day from one sentence |
| `store.js` | Saving on the device, and reading backups |
| `boards.js`, `views.js` | The boards, lists and forms |
| `forest.js`, `volcano.js` | The two 3D scenes (WebGL) |
| `motion.js` | Animation |
| `sw.js`, `manifest.webmanifest` | Offline use and installing |

After changing any file, raise the number in the first line of code in `sw.js` (`w27-1` to `w27-2`) so installed copies update.

The Archivo font is included under the SIL Open Font License; see `fonts/LICENSE.txt`.
