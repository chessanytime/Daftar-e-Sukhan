# Mukkamal

Independent Hindi poetry collection focused on Naveen Chourey. [Open the site](https://chessanytime.github.io/Daftar-e-Sukhan/).

Run locally with `python -m http.server 8000` and visit http://localhost:8000/. No build or account is required. GitHub Pages publishes the repository root on main.

## Add material

Add entries to the naveen array in poems.json. Use a permanent unique id for bookmarks, a Devanagari title, roman title, type (Performance, Excerpt, Poet’s notes or Poem), source, note and optional source url. Use excerpt for short extracts or text for approved full poems. Represent line breaks with \n. Keep attribution and publication permission on file. Link books in index.html. The earlier anthology is preserved in Git history at 096aa6d.

## Offline use

Install from a supporting browser over HTTPS. Saved hearts use daftarSaved in local storage on the current device. The service worker caches only this site's listed assets. External books, fonts and videos need a connection. Increment the version in sw.js when changing the asset list. Test search, heart persistence, reading dialogs and offline reload after installation.

## Notebook photographs

Notebook entries use opening words as search labels. Each images array lists reading order. The gallery uses selected page previews from Visual Pictures and Naveen Poetry on Photo. No full PDF is hosted. Keep the versioned URLs in index.html, app.js and sw.js consistent and add new photos to the service worker list.
