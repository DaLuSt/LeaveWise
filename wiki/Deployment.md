# Deployment — GitHub Actions & GitHub Pages

## Workflow

`.github/workflows/deploy.yml` triggert bij pushes naar `main` (en handmatig):

1. **test**: checkout → Node 22 → `npm ci` → `npm test`.
2. **deploy** (alleen bij geslaagde tests): build static artifact met alleen `index.html`, `src/` en `public/` (geen `node_modules` of tests) → `actions/configure-pages` → `upload-pages-artifact` → `deploy-pages`.

## GitHub Pages activeren

1. Push/merge naar `main` (de workflow test en deployt dan).
2. Ga naar **Settings → Pages** in de repository.
3. Kies onder **Build and deployment → Source** de optie **GitHub Actions**.
4. De site is daarna beschikbaar op `https://<username>.github.io/<repository>/`.

## Subpaden

Alle asset-paden zijn relatief (`./src/...`, `./public/...`), zodat de app ook correct werkt op een repository-subpad zoals `https://<username>.github.io/LeaveWise/`.
