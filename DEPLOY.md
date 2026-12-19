# ExamPulse — GitHub Pages-e deploy

Ei folder-e ekta ready workflow ache: `.github/workflows/pages.yml`.
Push korle GitHub nijei site publish kore dibe. Build step nai.

## Ekbar-er setup
1. GitHub-e notun repository banao (jemon `exampulse`). Public rakhle free Pages kaj kore.
2. Ei folder-er shob file (`.github` folder shoho) repo-r root-e upload/push koro, branch `main`.
   ```
   git init -b main
   git add .
   git commit -m "ExamPulse v55"
   git remote add origin https://github.com/<tomar-username>/exampulse.git
   git push -u origin main
   ```
3. Repo-te **Settings -> Pages -> Build and deployment -> Source: GitHub Actions** select koro.
4. **Actions** tab-e "Deploy ExamPulse to GitHub Pages" run hobe. Sobuj hole link pabe:
   `https://<tomar-username>.github.io/exampulse/`

## Phone-e install
Link ta Chrome-e khulo, tarpor menu theke **Install app / Add to Home screen**.
Prothom bar online-e khule thako; OCR-er Bangla/English file (~17MB) background-e cache hobe, tarpor offline-o cholbe.

## Notun version dewar niyom
Ekta command-i jotheshto:
```
python3 tools/release.py 55
```
Eta `sw.js`-er cache version `v55` kore, `css/` ar `js/` folder dekhe `CORE` list nijei banay, ar kono file missing thakle bole dey.
Tarpor commit + push. (Push-er somoy GitHub Actions-o ei check kore; list purono thakle deploy thambe.)
OCR/PDF engine (~17MB) ekta alada cache (`ep-heavy-v1`)-e thake, tai app update-e abar download hoy na.

## Kono kichu bhenge gele
App-e ekhon por-por 20 ta error nijer phone-e jomay (kothao pathay na). Browser console-e `epErrors()` likhle dekha jay.

## Data
User-er data shudhu tar phone/browser-e thake (localStorage + IndexedDB). Deploy korle data mushe jay na,
kintu browser-er site data clear korle jabe. Tai Profile theke maajhe maajhe **Backup** download korte bolo.

## v56 — security update (ki bodlalo)
- **Notun file `js/00a-security.js`** (shobar age load hoy): PIN hash, lockout, backup sanitizer, key migration.
- **PIN:** ekhon salt + PBKDF2 hash hoye thake, plaintext na. Purono PIN prothom bar unlock korle nijei hash e upgrade hoy.
  Settings e PIN box e `••••` dekhay (khali = off, ager moto thakle `••••` na chhuye Save). Bhul PIN er lockout ekhon reload korleo thake.
  Backup file / cloud sync e PIN ar recovery-answer hash **ar jay na**; restore korle ei device er PIN bodlay na.
  (4-digit PIN offline guess kora jay; eta privacy screen, encryption na.)
- **Storage key:** `exams, cfg, chap, bcsp, bcsp2` -> `ep_exams, ep_cfg, ep_chap, ep_bcsp, ep_bcsp2` (auto migrate). Onno project er sathe `github.io` origin share holeo collide korbe na.
- **Drive token** ekhon `sessionStorage` e (tab bondho korle jay). Update er por ekbar Drive e abar sign-in lagbe.
- **Cloud (Gist) sync:** ekhon shudhu allow-list kora key upload/restore hoy. Token, PIN, snapshot, error log jay na.
- **XSS:** `esc()` ekhon `'` o escape kore; exam date/number load er somoy validate hoy.
- **Service worker:** shudhu `examPulse-*` cache delete kore; `?go=`/`?source=` URL alada cache entry banay na.
- **Test:** `node tests/security.test.js` (CI te auto chole).
- Release: `python3 tools/release.py 56`
