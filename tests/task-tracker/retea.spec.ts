import { test, expect } from '../fixtures/dovezi';
import { LISTA, MESAJE, TASKURI_SIMULATE, TODO_ID } from '../api/date';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

// Rețea controlată: lista simulată, lista căzută, ștergere refuzată.
// Când lista cade, ruta stă în test și testul cere page + incarcare.

test.describe('Rețea – lista simulată', () => {
  test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

  test('lista simulată afișează cele trei task-uri', async ({ tracker }) => {
    await expect(tracker.rows, 'serverul simulat trimite 3 task-uri')
      .toHaveCount(3);
    await expect(
      tracker.taskRow('delectus aut autem'),
      'niciun task real nu ajunge în pagină',
    ).toHaveCount(0);
  });

  test('ștergerea refuzată afișează alerta și păstrează rândul', async (
    { tracker, page },
    testInfo,
  ) => {
    const titlu = 'Task simulat: raport de bug';
    await page.route(TODO_ID, async (route) => {
      if (route.request().method() !== 'DELETE') {
        await route.fallback();
        return;
      }
      await route.fulfill({ status: 500, body: 'Eroare simulată' });
    });

    const dialog = await test.step('Șterg și prind alerta', async () => {
      // Aștepți dialogul ÎNAINTE de click; altfel îl închide Playwright
      const alerta = page.waitForEvent('dialog');
      await tracker.deleteTask(titlu);
      return alerta;
    });
    await test.step('Verific mesajul și rândul', async () => {
      expect(dialog.message(), 'textul alertei').toBe(MESAJE.eroareStergere);
      await dialog.accept();
      await expect(tracker.taskRow(titlu), 'rândul rămâne în listă')
        .toBeVisible();
      await expect(tracker.rows, 'lista are tot 3 task-uri').toHaveCount(3);
    });
    await testInfo.attach('dupa-stergere-esuata.png', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
  });
});

test.describe('Rețea – lista nu se încarcă', () => {
  test('eroarea 500 la listă afișează mesajul', async (
    { page, incarcare, dovezi },
    testInfo,
  ) => {
    await page.route(LISTA, async (route) => {
      await route.fulfill({ status: 500, body: 'Internal Server Error' });
    });
    const tracker = new TaskTrackerPage(page);

    await test.step('Deschid pagina fără să aștept lista', async () => {
      await incarcare.open();
    });
    await test.step('Verific mesajul de eroare', async () => {
      await expect(incarcare.status, 'spinner-ul devine mesaj de eroare')
        .toHaveText(MESAJE.eroareLista);
      await expect(tracker.rows, 'lista rămâne goală').toHaveCount(0);
    });
    // Ce cereri a văzut fixture-ul dovezi, atașate și la succes
    await testInfo.attach('cereri-vazute.json', {
      body: JSON.stringify(dovezi, null, 2),
      contentType: 'application/json',
    });
  });

  test('rețeaua căzută la listă afișează același mesaj', async ({
    page,
    incarcare,
  }) => {
    await page.route(LISTA, async (route) => {
      await route.abort('internetdisconnected');
    });
    const tracker = new TaskTrackerPage(page);

    await incarcare.open();

    await expect(incarcare.loadError, 'mesajul apare și fără răspuns')
      .toBeVisible();
    await expect(tracker.rows, 'lista rămâne goală').toHaveCount(0);
  });
});
