import { test, expect } from '../fixtures/dovezi';
import { LISTA } from '../api/date';
import { serverCareCadeOData } from '../helpers/instabil';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

// Proiectul s17-esecuri (default: false): eșecuri INTENȚIONATE, ca să ai
// ce citi în raport și în Trace Viewer. Rulare: npm run test:esecuri
// Rezultat așteptat: 4 picate, 1 instabil (flaky), 1 trecut.

test.describe('Dosare de eșec', { tag: '@esecuri' }, () => {
  test('control · lista reală are cinci task-uri', async ({ tracker }) => {
    await expect(tracker.rows, 'lista inițială are 5 task-uri')
      .toHaveCount(5);
  });

  test('eșec 1 · asertare cu prioritatea greșită', async ({ tracker }) => {
    // Serverul nu trimite prioritatea: fiecare rând apare „Medie”
    await expect(
      tracker.taskRow('delectus aut autem'),
      'primul task ar trebui să aibă prioritatea „Ridicată”',
    ).toContainText('Ridicată');
  });

  test('eșec 2 · serverul răspunde 503 la listă', async ({
    page,
    incarcare,
  }) => {
    await page.route(LISTA, async (route) => {
      await route.fulfill({ status: 503, body: 'Service Unavailable' });
    });
    await incarcare.open();
    const tracker = new TaskTrackerPage(page);
    await expect(tracker.rows, 'lista ar trebui să aibă 5 task-uri')
      .toHaveCount(5);
  });

  test('eșec 3 · butonul acoperit de pop-up', async ({ page }) => {
    // Fără addLocatorHandler: pop-up-ul Chaos rămâne peste pagină
    await page.clock.install();
    await page.goto('/');
    const tracker = new TaskTrackerPage(page);
    await expect(tracker.rows).toHaveCount(5);
    await page.clock.fastForward(6_000); // pop-up-ul apare la 2–6 s
    await tracker.taskInput.fill('Task blocat de pop-up');
    await tracker.saveButton.click({ timeout: 3_000 });
  });

  test('eșec 4 · butonul „Exportă” nu există', async ({ tracker }) => {
    await expect(
      tracker.page.getByRole('button', { name: 'Exportă' }),
      'butonul Exportă ar trebui să existe',
    ).toBeVisible({ timeout: 2_000 });
  });

  test.describe('grupul instabil', () => {
    test.describe.configure({ retries: 2 });

    test(
      'instabil · lista vine la a doua încercare',
      {
        tag: '@flaky',
        annotation: {
          type: 'issue',
          description: 'Serverul răspunde uneori 500 la prima cerere',
        },
      },
      async ({ page, incarcare }, testInfo) => {
        await serverCareCadeOData(page, testInfo);
        await incarcare.open();
        const tracker = new TaskTrackerPage(page);
        await expect(tracker.rows).toHaveCount(3, { timeout: 3_000 });
      },
    );
  });
});
