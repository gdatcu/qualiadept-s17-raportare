# QualiAdept QA Automation Bootcamp – Sesiunea 17: Raportare și Debugging avansat

English version: https://github.com/gdatcu/qualiadept-s17-raportare-en

Repository-ul Sesiunii 17 (Modulul 7 – Interceptare Rețea & Advanced Testing): un test roșu devine un **dosar de
investigație**. Raportul HTML arată eroarea, diff-ul, pașii, captura de ecran, video-ul și trace-ul; Trace Viewer
arată pagina la fiecare acțiune, log-ul de acționabilitate, consola și rețeaua. Testele se explică singure
(`test.step`, mesaje la `expect`, atașamente, tag-uri și adnotări), iar testele instabile se găsesc cu `--repeat-each`,
se recunosc în raport („flaky”) și se pun în carantină cu motiv și tichet. Lanțul de fixture-uri: `tracker.ts` (S14) →
`api.ts` (S16) → `dovezi.ts` (S17: cererile API și consola, atașate automat la eșec).

Aplicația testată: **Task Tracker** la <https://tasktracker.qualiadept.eu>. Copia locală (v1.4) este în `task-tracker/`
(`BASE_URL=http://localhost:3000`), plus `serve.json`. Niciun test din acest repo nu depinde de versiunea publicată.
Datele vin de la jsonplaceholder: POST și DELETE răspund, dar nu salvează nimic.

> ⚠️ Local rulezi cu `retries: 0`, deci `trace: 'on-first-retry'` nu înregistrează nimic. Pentru un trace local:
> `npm run test:trace` sau `npx playwright test --trace on`.

## Pornire rapidă

```bash
git clone https://github.com/gdatcu/qualiadept-s17-raportare.git
cd qualiadept-s17-raportare
npm install
npx playwright install
npm run check:hygiene
npm run typecheck
npm run test:tracker
```

Cerințe: Node.js 22, 24 sau 26, `@playwright/test` 1.66 și TypeScript 7.1 (din `package.json`).
Comenzile de rulare la îndemână: [CHEATSHEET.md](CHEATSHEET.md).

## Ce conține

| Folder / fișier | Conținut |
|---|---|
| `tests/api/date.ts` | Din S16, neschimbat: `LISTA`, `TODOS`, `TODO_ID`, `TaskApi`, `TASKURI_SIMULATE`, `MESAJE`, `taskApi()` |
| `tests/pages/` | Clasele din S13 și `ListLoad` din S16, neschimbate |
| `tests/fixtures/` | `tracker.ts` (S14), `api.ts` (S16) și `dovezi.ts` (S17, fixture automat cu dovezi la eșec) |
| `tests/helpers/instabil.ts` | Instabilitate controlată pentru lecție: `serverCareCadeOData`, `serverCareCadeDinCandInCand` |
| `tests/s17/` | Exemplele și rezolvările din capitolele 1–5 și 7 ale materialului |
| `tests/s17-esecuri/` | Eșecuri INTENȚIONATE pentru raport și Trace Viewer (proiect `s17-esecuri`, doar la cerere) |
| `tests/task-tracker/` | Suita A – Task Tracker cu dovezi la eșec, pe Chromium, Firefox și WebKit |
| `tests/playground/` | Suita B – UI Testing Playground (AJAX și bara de progres) |
| `tests/tema/` | Starter-ele temei (Modulul 17 pe certify.qualiadept.eu) – **fără soluție** |
| `scripts/check-hygiene.mjs` | Igiena S16 + Report Hygiene Policy (pași cu `await`, retries ≤ 2, carantină cu motiv, `@flaky` cu tichet) |
| `task-tracker/` | Copia locală a aplicației (v1.4) |

## Proiecte și scripturi

| Comandă | Ce face |
|---|---|
| `npm test` | Proiectele implicite: `task-tracker-*`, `s17-exemple`, `playground` (verde local și pe CI) |
| `npm run test:tracker` | Doar Suita A (`task-tracker-*`) |
| `npm run test:exemple` | Exemplele din material (`s17-exemple`, doar Chromium) |
| `npm run test:esecuri` | Eșecurile intenționate, cu trace la fiecare test picat: 4 picate, 1 flaky, 1 trecut |
| `npm run test:flaky` | Testele cu tag-ul `@flaky` din exemple |
| `npm run test:repeat` | Testele `@repeat`, de câte 6 ori (`--repeat-each=6`) |
| `npm run test:trace` | Exemplele cu trace pentru fiecare test (`--trace on`) |
| `npm run test:playground` | Doar Suita B (UI Testing Playground) |
| `npm run test:tema` | Starter-ele temei (proiectul `tema`, exclus din `npm test`) |
| `npm run test:ui` | Modul UI |
| `npm run check:hygiene` | Igiena S16 + Report Hygiene Policy pe `tests/` |
| `npm run typecheck` | Verificarea tipurilor (`tsc --noEmit`; `tests/tema` este exclus, starter-ele sunt incomplete) |
| `npm run report` | Raportul HTML |

Copia locală: `BASE_URL=http://localhost:3000 npm run test:tracker` (în PowerShell setezi întâi `$env:BASE_URL`); config-ul
pornește singur `npx serve task-tracker -l 3000`.

## Tema M17

Starter-ele sunt în `tests/tema/` (`playwright.config.ts` și `task-tracker-debug.spec.ts`), identice cu Workspace-ul
platformei. Platforma verifică config-ul doar static și rulează spec-ul cu configurația ei (retries 0, fără trace): de
aceea reîncercările testului instabil vin din `test.describe.configure({ retries: 2 })`. `test.skip`, `test.fixme` și
`test.fail` sunt respinse. Regulile se verifică pe tot textul fișierului, inclusiv pe comentarii: șterge TODO-urile
înainte de Submit.

Site-urile publice (UI Testing Playground) se pot schimba fără anunț; testele pe ele nu intră în CI-ul echipei.
