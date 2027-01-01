// Verificarea de igienă S17: regulile din S16, fără cele de autentificare,
// + Report Hygiene Policy (RHP 1–4).
// Rulare: npm run check:hygiene (fără browser, fără rețea).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const RADACINA = process.cwd();
const TESTE = join(RADACINA, 'tests');
const TEMA = join(TESTE, 'tema');

// MHP 1: apelurile care înregistrează rute
const RUTE = [
  'page.route(',
  'context.route(',
  'page.routeFromHAR(',
  'context.routeFromHAR(',
];

// MHP 2: acțiunile pe o rută interceptată
const ACTIUNI = [
  'route.fulfill(',
  'route.continue(',
  'route.abort(',
  'route.fallback(',
  'route.fetch(',
];

// MHP 3: tipare care prind tot (pagina, CSS, scripturi)
const PRINDE_TOT = /route\(\s*(['"`]\*\*\/\*['"`]|\/\.\*\/)/;

// RHP 2: retry-uri cerute de un grup sau de un fișier
const RETRY_GRUP = /configure\(\s*\{[^}]*\bretries:\s*(\d+)/;
const RETRY_MAXIM = 2;

// RHP 3: fixme/skip fără nicio explicație
const FARA_MOTIV = /\btest\.(fixme|skip)\(\s*\)/;

// Regulile din S15–S16, pe linie
const INTERZISE = [
  ['waitForTimeout', 'pauză fixă: așteaptă o stare'],
  ['page.pause', 'page.pause() uitat în test'],
  ['.only(', '.only() oprește restul suitei'],
  ['expect(await', 'expect(await …) nu reîncearcă'],
];
const GOTO_ABSOLUT = /goto\(\s*['"`]http/;

// Toate fișierele .ts din tests/, fără tests/tema/
function fisiereTs(dir) {
  const rezultat = [];
  for (const nume of readdirSync(dir)) {
    const cale = join(dir, nume);
    if (statSync(cale).isDirectory()) {
      if (cale !== TEMA) rezultat.push(...fisiereTs(cale));
    } else if (nume.endsWith('.ts')) {
      rezultat.push(cale);
    }
  }
  return rezultat;
}

const probleme = [];
const raporteaza = (fisier, nr, mesaj) => {
  probleme.push(`${fisier}:${nr} – ${mesaj}`);
};

// true dacă textul dinaintea apelului îl așteaptă sau îl întoarce
const esteAsteptat = (inainte) =>
  /\b(await|return)\s/.test(inainte) || /=>\s*$/.test(inainte);

function verificaLinia(fisier, linie, nr, ePagina) {
  const curata = linie.trim();
  if (curata.startsWith('//') || curata.startsWith('*')) return;

  if (RUTE.some((ruta) => linie.includes(ruta))) {
    if (!/^(await|return)\s/.test(curata)) {
      raporteaza(fisier, nr, 'MHP 1: rută fără await');
    }
  }

  for (const actiune of ACTIUNI) {
    const poz = linie.indexOf(actiune);
    if (poz === -1) continue;
    if (!esteAsteptat(linie.slice(0, poz))) {
      raporteaza(fisier, nr, `MHP 2: ${actiune}) fără await`);
    }
  }

  if (PRINDE_TOT.test(linie)) {
    raporteaza(fisier, nr, 'MHP 3: tipar care prinde tot');
  }

  // RHP 1: un pas fără await nu așteaptă
  const pas = linie.indexOf('test.step(');
  if (pas !== -1 && !esteAsteptat(linie.slice(0, pas))) {
    raporteaza(fisier, nr, 'RHP 1: test.step() fără await');
  }

  // RHP 2: retry-urile mari ascund instabilitatea
  const retry = linie.match(RETRY_GRUP);
  if (retry && Number(retry[1]) > RETRY_MAXIM) {
    raporteaza(fisier, nr, `RHP 2: retries: ${retry[1]} – maxim 2`);
  }

  // RHP 3: spune de ce
  if (FARA_MOTIV.test(linie)) {
    raporteaza(fisier, nr, 'RHP 3: fixme/skip fără motiv');
  }

  for (const [tipar, mesaj] of INTERZISE) {
    if (linie.includes(tipar)) raporteaza(fisier, nr, mesaj);
  }
  if (linie.includes('force: true') && !linie.includes('rmSync(')) {
    raporteaza(fisier, nr, 'force: true ascunde problema reală');
  }
  if (GOTO_ABSOLUT.test(linie)) {
    raporteaza(fisier, nr, 'goto cu URL absolut: folosește baseURL');
  }
  if (ePagina && /\b(expect|test)\(/.test(linie)) {
    raporteaza(fisier, nr, 'clasa de pagină conține expect( sau test(');
  }
}

// Reguli pe tot fișierul (raportate la linia 1)
function verificaFisierul(fisier, continut) {
  if (/^tests\/task-tracker\/.*\.spec\.ts$/.test(fisier)) {
    if (!continut.includes("from '../fixtures/dovezi'")) {
      raporteaza(fisier, 1, "Suita A importă test din '../fixtures/dovezi'");
    }
    if (continut.includes("from '@playwright/test'")) {
      raporteaza(fisier, 1, "Suita A nu importă din '@playwright/test'");
    }
  }
  // RHP 4: un test instabil are un tichet
  const areFlaky = continut.includes("'@flaky'");
  if (areFlaky && !continut.includes("type: 'issue'")) {
    raporteaza(fisier, 1, 'RHP 4: @flaky fără adnotare issue');
  }
}

const fisiere = fisiereTs(TESTE);
for (const cale of fisiere) {
  const fisier = relative(RADACINA, cale).split(sep).join('/');
  const continut = readFileSync(cale, 'utf8');
  const ePagina = fisier.startsWith('tests/pages/');
  continut.split(/\r?\n/).forEach((linie, i) => {
    verificaLinia(fisier, linie, i + 1, ePagina);
  });
  verificaFisierul(fisier, continut);
}

if (probleme.length > 0) {
  console.error(`✗ Igienă: probleme găsite – ${probleme.length}`);
  for (const problema of probleme) console.error(`  ${problema}`);
  console.error(`  (${fisiere.length} fișiere verificate)`);
  process.exit(1);
}
console.log(`✓ Igienă OK: ${fisiere.length} fișiere verificate`);
