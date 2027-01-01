import type { ConsoleMessage } from '@playwright/test';
import { test, expect } from '../fixtures/dovezi';

// Capitolul 5: dovezile pe care le citești când un test pică în CI.
// Testele sunt verzi: arată cum arată o pagină sănătoasă.

// Avertismentul pop-up-ului Chaos: comportament cunoscut al aplicației
const eChaos = (text: string): boolean => text.startsWith('[Chaos Mode]');

// Dacă browserul raportează 404 pentru favicon: zgomot, nu aplicația
const eFavicon = (mesaj: ConsoleMessage): boolean =>
  mesaj.location().url.endsWith('/favicon.ico');

test('pagina se încarcă fără erori în consolă', async ({
  tracker,
  page,
}) => {
  await expect(tracker.rows, 'lista reală are 5 task-uri').toHaveCount(5);

  // consoleMessages() (1.56): mesajele adunate până acum, inclusiv
  // cele scrise la încărcare, înainte de corpul testului
  const mesaje = await page.consoleMessages();
  const probleme = mesaje
    .filter((m) => m.type() === 'error' || m.type() === 'warning')
    .filter((m) => !eChaos(m.text()) && !eFavicon(m))
    .map((m) => `[${m.type()}] ${m.text()}`);

  expect(probleme, 'doar avertismentul Chaos e permis').toEqual([]);
});

test('adăugarea unui task nu aruncă erori în pagină', async ({
  tracker,
  page,
  cereriPost,
}) => {
  // Ascultătorul pornește aici: prinde tot ce urmează
  const erori: string[] = [];
  page.on('pageerror', (eroare) => {
    erori.push(eroare.message);
  });

  const nume = 'Task nou: fără erori în pagină';
  await tracker.addTask(nume, 'high');
  await expect(tracker.taskRow(nume)).toContainText('Ridicată');
  expect(cereriPost).toHaveLength(1);

  // pageErrors() (1.56): și excepțiile de dinainte de ascultător
  const toate = await page.pageErrors();
  expect(erori, 'nicio excepție după adăugare').toEqual([]);
  expect(toate.map((e) => e.message), 'nicio excepție în pagină')
    .toEqual([]);
});

test('dovezile conțin GET-ul listei cu 200', async ({
  tracker,
  dovezi,
}) => {
  await expect(tracker.rows).toHaveCount(5);

  // dovezi se umple asincron: expect.poll reîncearcă până trece
  await expect
    .poll(() => dovezi.find((c) => c.url.includes('_limit=5'))?.status, {
      message: 'GET-ul listei apare în dovezi cu 200',
    })
    .toBe(200);

  const cazute = dovezi.filter((c) => c.status === null);
  expect(cazute, 'nicio cerere API căzută').toEqual([]);
});

test('atașează la raport un bug report în markdown', async ({
  tracker,
  dovezi,
}, testInfo) => {
  await expect(tracker.rows).toHaveCount(5);
  await expect.poll(() => dovezi.length).toBeGreaterThan(0);

  const cereri = dovezi
    .map((c) => `- ${c.metoda} ${c.url} → ${c.status ?? c.eroare}`)
    .join('\n');

  // Datele vin din test, nu sunt scrise de mână
  const raport = [
    `# [Demo] ${testInfo.title}`,
    '',
    '## Pași',
    '1. Deschid Task Tracker (`/`).',
    '2. Aștept lista de task-uri.',
    '',
    '## Așteptat / obținut',
    '- Așteptat: 5 task-uri în listă.',
    '- Obținut: 5 task-uri (raport demonstrativ, testul a trecut).',
    '',
    '## Mediu',
    `- Proiect: ${testInfo.project.name}`,
    `- Pagina: ${tracker.page.url()}`,
    `- Încercarea: ${testInfo.retry}`,
    '',
    '## Cereri API',
    cereri,
  ].join('\n');

  await testInfo.attach('bug-report.md', {
    body: raport,
    contentType: 'text/markdown',
  });
});
