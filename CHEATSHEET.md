# Cheatsheet Playwright – comenzi de rulare

*QualiAdept QA Automation Bootcamp · actualizat pentru S17 (Raportare și Debugging) · Playwright 1.66*

> **🧭 Cum folosești foaia**
>
> Toate comenzile se rulează din folderul proiectului (`qualiadept-s17-raportare` sau proiectul tău). Ce e între `< >` înlocuiești cu valoarea ta. Lista completă a opțiunilor o vezi oricând cu `npx playwright test --help` sau în [documentația oficială](https://playwright.dev/docs/test-cli).

## 1. Prima dată pe un calculator nou

**Instalare (o singură dată pe proiect)**

```bash
node -v                              # Node.js 22 sau mai nou
npm install                          # dependențele din package.json
npx playwright install               # browserele: Chromium, Firefox, WebKit
npx playwright install chromium      # doar Chromium (mai rapid)
npx playwright --version             # ce versiune de Playwright ai
```

## 2. Scripturile din repo-ul sesiunii

| Comandă | Ce rulează |
|---|---|
| `npm test` | Proiectele implicite: Task Tracker × 3 browsere, `s17-exemple`, `playground` |
| `npm run test:tracker` | Doar Suita A (Task Tracker), pe Chromium, Firefox și WebKit |
| `npm run test:exemple` | Exemplele din material (`tests/s17`) |
| `npm run test:esecuri` | Eșecurile intenționate (`s17-esecuri`), cu `--trace retain-on-failure` |
| `npm run test:flaky` | Exemplele cu tag-ul `@flaky` |
| `npm run test:repeat` | Exemplele `@repeat`, fiecare de 6 ori |
| `npm run test:trace` | Exemplele cu trace pentru fiecare test (`--trace on`) |
| `npm run test:playground` | Doar suita pe UI Testing Playground |
| `npm run test:tema` | Starter-ele temei (proiectul `tema`, exclus din `npm test`) |
| `npm run test:ui` | Modul UI (interfață grafică, cu reluare la salvare) |
| `npm run report` | Deschide ultimul raport HTML |
| `npm run check:hygiene` | Igiena S16 + Report Hygiene Policy |
| `npm run typecheck` | Verifică tipurile (`tsc --noEmit`); Playwright rulează testele și cu erori de tip |

Opțiunile de mai jos merg și cu scripturile, dacă le pui după `--`: `npm test -- --headed` sau `npm run test:tracker -- --grep "adaugă"`.

## 3. CE rulez: selecția testelor

Toate comenzile încep cu `npx playwright test`; în tabel e doar ce adaugi după.

| npx playwright test … | Efect |
|---|---|
| *(nimic)* | Toate testele din proiectele implicite |
| `tests/s17/` | Un folder |
| `02-trace` | Fișierele al căror cale conține textul (filtru regex) |
| `tests/s17/02-trace.spec.ts:15` | Doar testul de la linia 15 |
| `--grep "Salvează"` | Testele al căror titlu conține textul (regex) |
| `--grep "@flaky"` | Testele cu tag-ul `@flaky` |
| `--grep-invert "@lent"` | Toate, **în afară de** cele care se potrivesc |
| `--project=task-tracker-chromium` | Un singur proiect (browser / device) |
| `--project="task-tracker-*"` | Mai multe proiecte, cu wildcard |
| `--project=s17-esecuri` | Un proiect cu `default: false` (nu rulează în `npm test`) |
| `--last-failed` | Doar testele picate la rularea anterioară |
| `--only-changed` | Doar fișierele modificate și necomise (Git) |
| `--list` | Listează testele, fără să le ruleze |

## 4. CUM rulez: vizibil, depanare, repetare

| Comandă | Efect |
|---|---|
| `--headed` | Vezi browserul (implicit rulează ascuns) |
| `--ui` | Modul UI: alegi testele, vezi pașii și DOM-ul la fiecare pas |
| `--debug` | Playwright Inspector, pas cu pas (headed, 1 worker, fără timeout, se oprește la primul eșec) |
| `--workers=1` | Fără paralelizare: un test după altul |
| `-x` | Se oprește la primul test picat |
| `--repeat-each=10` | Rulează fiecare test de 10 ori (vânătoare de teste instabile) |
| `--shuffle` | Ordine aleatorie; seed-ul afișat la start îl dai din nou ca să reproduci ordinea |
| `--retries=2` | Reia de cel mult 2 ori testele picate |
| `--fail-on-flaky-tests` | Pică rularea dacă un test trece doar la reluare |
| `--timeout=60000` | Timeout de 60 s pe test, doar pentru această rulare |
| `--trace on` | Forțează trace-ul pentru toate testele, fără să atingi config-ul |

**Combinații folosite des**

```bash
npx playwright test --project=task-tracker-chromium --headed -x
npx playwright test tests/s17/02-trace.spec.ts --project=s17-exemple --debug
npx playwright test --grep "@repeat" --repeat-each=6 --workers=1
npx playwright test --last-failed --trace on
```

## 5. Reporteri

| Comandă / opțiune | Efect |
|---|---|
| `--reporter=line` | ÎNLOCUIEȘTE reporterii din config: `list`, `line`, `dot`, `html`, `json`, `junit`, `github`, `blob`, `failures` |
| `--add-reporter=<nume>` | Adaugă un reporter PESTE cei din config (1.63) |
| `--reporter=failures` | Doar eșecurile și reîncercările reușite, pe măsură ce apar, apoi un rezumat (1.65) |
| `['html', { open: 'never' }]` | Raportul HTML nu se deschide singur (`always`, `never`, `on-failure`) |
| `['html', { onlyFailures: true }]` | În raport doar testele picate, flaky și întrerupte (1.65) |
| `['json', { outputFile: 'rezultate/r.json' }]` | Rezultatele ca JSON, pentru alte unelte |
| `['junit', { outputFile: 'rezultate/junit.xml' }]` | Format JUnit, citit de multe servere de CI |

În raportul HTML: filtre `@tag`, `!@tag`, `p:proiect`; tab-ul **Speedboard** (testele după durată); butonul **Copy prompt** pe erori.

## 6. DUPĂ rulare: raport și trace

**Rapoarte și dovezi**

```bash
npx playwright show-report                          # raportul HTML (playwright-report/)
npx playwright show-report raport.zip               # direct dintr-o arhivă .zip (1.60)
npx playwright show-trace test-results/<folder>/trace.zip
npx playwright show-trace                           # deschide viewer-ul și încarci fișierul
```

Capturile, video-urile și trace-urile testelor picate sunt în `test-results/<numele-testului>/`. Un trace se poate deschide și pe [trace.playwright.dev](https://trace.playwright.dev): se încarcă în browserul tău, datele nu pleacă nicăieri.

## 7. Screenshot, video și trace: moduri

| Opțiune (în `use`) | Valori | În S17 |
|---|---|---|
| `screenshot` | `'off'`, `'on'`, `'only-on-failure'` | `'only-on-failure'` |
| `video` | aceleași 7 moduri ca trace (1.61) | `'retain-on-failure'` |
| `trace` | `'off'`, `'on'`, `'retain-on-failure'`, `'retain-on-first-failure'`, `'retain-on-failure-and-retries'`, `'on-first-retry'`, `'on-all-retries'` | `'on-first-retry'` |

**Local, cu `retries: 0`, `on-first-retry` nu înregistrează nimic.** Ceri trace-ul din linia de comandă: `--trace on` pentru toate testele, `--trace retain-on-failure` doar pentru cele picate, `--trace retain-on-failure-and-retries` ca să compari încercarea picată cu cea trecută a unui test flaky.

Pentru screenshot și video nu există opțiune în linia de comandă. Le legi o dată de o variabilă de mediu:

**playwright.config.ts (fragment use)**

```ts
use: {
  screenshot: process.env.SCREENSHOT === 'on' ? 'on' : 'only-on-failure',
  video: process.env.VIDEO === 'on' ? 'on' : 'retain-on-failure',
  trace: 'on-first-retry',
},
```

**Pornești video și capturi pentru o rulare**

```bash
# PowerShell (Windows)
$env:VIDEO="on"; $env:SCREENSHOT="on"
npx playwright test --project=task-tracker-chromium
Remove-Item Env:VIDEO, Env:SCREENSHOT
# bash (macOS / Linux / Git Bash)
VIDEO=on SCREENSHOT=on npx playwright test --project=task-tracker-chromium
```

Doar pentru un fișier de test, scrii la începutul lui: `test.use({ video: 'on', screenshot: 'on' });`

## 8. Teste instabile: retries și carantină

| Unde | Ce scrii |
|---|---|
| Config | `retries: process.env.CI ? 2 : 0` |
| Un grup sau un fișier | `test.describe.configure({ retries: 2 });` (maximum 2, regula RHP 2) |
| La rulare, în test | `testInfo.retry` = 0 la prima rulare, 1 la prima reîncercare |
| Test instabil, cu tichet | `{ tag: '@flaky', annotation: { type: 'issue', description: '…' } }` |
| Carantină, cu motiv | `test.fixme('motivul și tichetul');` (niciodată fără motiv, regula RHP 3) |

Un test „flaky” a picat, apoi a trecut la o reîncercare. După fiecare eșec, Playwright pornește un worker nou.

## 9. Mediul țintă și variabilele de mediu

| Variabilă | PowerShell | bash |
|---|---|---|
| `BASE_URL` (aplicația locală) | `$env:BASE_URL="http://localhost:3000"` | `BASE_URL=http://localhost:3000` |
| `CI` (simulezi serverul de CI) | `$env:CI="true"` | `CI=true` |
| `PWDEBUG` (Inspector) | `$env:PWDEBUG="1"` | `PWDEBUG=1` |
| `PLAYWRIGHT_HTML_OPEN` | `$env:PLAYWRIGHT_HTML_OPEN="never"` | `PLAYWRIGHT_HTML_OPEN=never` |

În bash pui variabila chiar înaintea comenzii (`BASE_URL=http://localhost:3000 npx playwright test`) și e valabilă doar pentru ea. În PowerShell o setezi separat și rămâne activă până închizi terminalul; o ștergi cu `Remove-Item Env:BASE_URL`.

## 10. Problemă → comandă

| Situație | Ce rulezi |
|---|---|
| „Executable doesn't exist” | `npx playwright install` |
| `check:hygiene` iese cu cod 1 | Citește regula din mesaj: `await` pe `test.step`, retries ≤ 2, motiv la `fixme`/`skip`, `@flaky` cu `type: 'issue'` |
| Nu găsesc niciun `trace.zip` după o rulare locală | `on-first-retry` cu retries 0 nu înregistrează nimic: `--trace on` |
| Testul pică cu „intercepts pointer events” | Un pop-up acoperă elementul: `addLocatorHandler` înainte de `goto` (vezi trace-ul, tab-ul Log) |
| Lista e goală și spinner-ul scrie „Eroare la aducerea datelor!” | Serverul a răspuns cu eroare: tab-ul Network din trace sau `cereri-api.json` din raport |
| Raportul nu se deschide după rulare | E setat `open: 'never'`: `npm run report` |
| Raportul a dispărut după o rulare nouă | Fiecare rulare suprascrie `playwright-report/`: copiază-l sau folosește `outputFolder` |
| Un test pică doar uneori | `--repeat-each=10 --workers=1`, apoi `--shuffle` |
| Pică doar în suită, singur trece | Dependență de ordine sau date partajate: `--shuffle`, date proprii fiecărui test |
| Am reparat, vreau să reiau doar ce a picat | `--last-failed` |
| Vreau să văd ce face testul | `--headed`, `--ui` sau `--debug` |
| Testul așteaptă 30 s la `tracker.goto()` | Cererea listei nu primește răspuns (e ținută „în aer” sau serverul e lent): deschizi pagina cu `incarcare.open()` |
| Rularea durează prea mult | `--project=<un singur proiect>`, un singur fișier, sau tab-ul Speedboard din raport |
| `net::ERR_CONNECTION_REFUSED` pe localhost | Aplicația locală nu rulează sau `BASE_URL` a rămas setat |
| „test.only is not allowed” | Ai `CI` setat și un `test.only` uitat în cod |
