import { test, expect } from '../fixtures/dovezi';
import { TASKURI_SIMULATE, TODO_ID } from '../api/date';

// CRUD pe lista simulată; POST prin spionul cereriPost (201 simulat)
test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

const TITLURI_SIMULATE = TASKURI_SIMULATE.map((task) => task.title);
const PRIMUL = 'Task simulat: verificare login';
const AL_DOILEA = 'Task simulat: raport de bug';

test.describe('CRUD – lista simulată', () => {
  test('adaugă un task cu prioritate ridicată', async (
    { tracker, cereriPost },
    testInfo,
  ) => {
    const nume = 'CRUD: raport de performanță';

    await test.step('Completez formularul și salvez', async () => {
      await tracker.addTask(nume, 'high');
    });
    await test.step('Verific rândul nou', async () => {
      await expect(tracker.taskRow(nume), 'rândul nou are „Ridicată”')
        .toContainText('Ridicată');
      await expect(tracker.rows, '3 simulate + 1 nou').toHaveCount(4);
    });
    await test.step('Verific ce a plecat spre server', async () => {
      expect(cereriPost, 'un singur POST').toHaveLength(1);
      expect(cereriPost[0], 'corpul POST-ului').toMatchObject({
        title: nume,
        priority: 'high',
      });
    });
    // Dovadă și la succes: cum arăta lista după adăugare
    await testInfo.attach('lista-dupa-adaugare.png', {
      body: await tracker.page.screenshot(),
      contentType: 'image/png',
    });
  });

  test('adaugă două task-uri la rând, în ordine', async ({
    tracker,
    cereriPost,
  }) => {
    const primul = 'CRUD: primul task nou';
    const alDoilea = 'CRUD: al doilea task nou';

    await test.step('Adaug primul task', async () => {
      await tracker.addTask(primul);
      // Aștept rândul: abia apoi formularul e gata pentru al doilea
      await expect(tracker.taskRow(primul)).toBeVisible();
    });
    await test.step('Adaug al doilea task', async () => {
      await tracker.addTask(alDoilea, 'low');
      await expect(tracker.taskRow(alDoilea)).toContainText('Scăzută');
    });
    await test.step('Verific ordinea în listă și în cereri', async () => {
      await expect(tracker.rows, 'noile task-uri apar la final')
        .toContainText([...TITLURI_SIMULATE, primul, alDoilea]);
      expect(
        cereriPost.map((cerere) => cerere.title),
        'POST-urile pleacă în ordinea click-urilor',
      ).toEqual([primul, alDoilea]);
    });
  });

  test('marchează un task ca finalizat', async ({ tracker }) => {
    await test.step('Finalizez primul task', async () => {
      await tracker.completeTask(PRIMUL);
    });
    await test.step('Verific titlul tăiat', async () => {
      await expect(tracker.taskTitle(PRIMUL), 'titlul primește .completed')
        .toHaveClass(/completed/);
      await expect(tracker.taskTitle(AL_DOILEA), 'restul rămân active')
        .not.toHaveClass(/completed/);
    });
  });

  test('șterge un task confirmat de server', async ({ tracker, page }) => {
    await page.route(TODO_ID, async (route) => {
      if (route.request().method() !== 'DELETE') {
        await route.fallback();
        return;
      }
      await route.fulfill({ status: 200, json: {} });
    });

    await test.step('Șterg al doilea task', async () => {
      await tracker.deleteTask(AL_DOILEA);
    });
    await test.step('Verific că rândul a dispărut', async () => {
      await expect(tracker.taskRow(AL_DOILEA), 'rândul șters dispare')
        .toHaveCount(0);
      await expect(tracker.rows, 'rămân două task-uri').toHaveCount(2);
    });
  });
});
