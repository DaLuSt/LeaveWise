# Deployment — GitHub Actions & GitHub Pages

## Workflow

`.github/workflows/deploy.yml` triggert bij pushes naar `main` (en handmatig):

1. **test**: checkout → Node 22 → `npm ci` → `npm test`.
2. **deploy** (alleen bij geslaagde tests): build static artifact met `index.html`, `sw.js`, `src/` en `public/` (geen `node_modules` of tests) → `actions/configure-pages` → `upload-pages-artifact` → `deploy-pages`.

## GitHub Pages activeren

1. Push/merge naar `main` (de workflow test en deployt dan).
2. Ga naar **Settings → Pages** in de repository.
3. Kies onder **Build and deployment → Source** de optie **GitHub Actions**.
4. De site is daarna beschikbaar op `https://<username>.github.io/<repository>/`.

## Subpaden

Alle asset-paden zijn relatief (`./src/...`, `./public/...`), zodat de app ook correct werkt op een repository-subpad zoals `https://<username>.github.io/LeaveWise/`.

## Offline & PWA (#5)

- `sw.js` staat in de **repository-root** (niet in `public/`), zodat de service-worker-scope de hele app dekt, ook op subpaden. De deploy kopieert `sw.js` daarom expliciet naar `_site/`.
- De worker precachet de complete app shell (`index.html`, `src/`, `public/`) bij installatie; daarna werkt de app volledig offline. Fetch-strategie is **network-first** met cache-fallback, dus updates worden online altijd opgehaald en oude caches worden bij activate verwijderd.
- `public/manifest.json` heeft `start_url`/`scope` relatief (`../`), standalone display en PNG-iconen (192/512, incl. maskable) naast de SVG favicon.
- Registratie in `src/main.js` is best-effort; de app werkt ook zonder service worker. Installatie als PWA vereist HTTPS, wat GitHub Pages levert.
