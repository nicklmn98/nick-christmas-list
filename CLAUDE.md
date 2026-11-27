# Nick's Christmas List

A single static page (index.html) deployed with GitHub Pages.

- No build step, framework, or dependencies. Do not add any.
- Keep it one self-contained index.html.
- .nojekyll tells GitHub Pages to serve the files as-is.
- Deploy: GitHub Pages from the `main` branch, root folder (`/`).
- The repo must be public for free GitHub Pages.
- To update the list later: edit the items in index.html (don't replace the whole file), commit, and push to main. Pages redeploys automatically in about a minute.

## Shared "Bought" marks
- Bought marks are shared through a Google Apps Script web app (source: apps-script/Code.gs) bound to the "Christmas list – bought" Google Sheet in Nick's Drive.
- index.html holds its /exec URL in `const API=...`. If index.html is ever replaced wholesale, keep the API constant and the sync code, or marks stop sharing.
- Marks are keyed by item name (the first field of each item). Renaming an item drops its mark.
- To change the script: edit it in the sheet's Apps Script, then Deploy > Manage deployments > edit > New version, so the /exec URL stays the same.
