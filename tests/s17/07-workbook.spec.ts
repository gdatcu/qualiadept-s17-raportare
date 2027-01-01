import { test, expect } from '../fixtures/dovezi';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';
import { TASKURI_SIMULATE } from '../api/date';
import { serverCareCadeDinCandInCand } from '../helpers/instabil';

// Workbook S17: fiecare exercițiu are propriul describe
test.describe('Ex 1 – raportul pe două canale', () => {
  test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

  test('Ex 1 – lista simulată are trei rânduri', async ({ tracker }) => {
    await expect(tracker.rows, 'lista simulată are 3 task-uri')
      .toHaveCount(3);
    await expect(
      tracker.taskRow('Task simulat: verificare login'),
      'primul task simulat e pe ecran',
    ).toBeVisible();
  });
});

test.describe('Ex 2 – cererea DELETE în trace', () => {
  test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

  test('Ex 2 – ștergerea trimite o cerere DELETE', async ({
    tracker,
    dovezi,
  }) => {
    const titlu = 'Task simulat: raport de bug';
    await tracker.deleteTask(titlu);

    await expect(tracker.taskRow(titlu), 'rândul șters dispare')
      .toHaveCount(0);
    await expect(tracker.rows, 'rămân două task-uri').toHaveCount(2);
    await expect
      .poll(
        () =>
          dovezi.some((c) => c.metoda === 'DELETE' && c.status === 200),
        { message: 'serverul a confirmat ștergerea cu 200' },
      )
      .toBe(true);
  });
});

test.describe('Ex 3 – CRUD pas cu pas', () => {
  test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

  test('Ex 3 – adaug, finalizez și șterg, în pași', async ({
    tracker,
    cereriPost,
    verifica,
  }) => {
    const nou = 'Ex 3 – task creat în pași';
    const deSters = 'Task simulat: raport de bug';

    await test.step('Create: adaug un task nou', async () => {
      await tracker.addTask(nou, 'high');
      await expect(tracker.taskRow(nou), 'task-ul nou apare în listă')
        .toBeVisible();
      await expect
        .poll(() => cereriPost.length, { message: 'a plecat un POST' })
        .toBe(1);
    });

    await test.step('Read: citesc lista', async () => {
      await expect(tracker.rows, '3 simulate + 1 nou').toHaveCount(4);
      await expect(tracker.taskRow(nou), 'insigna arată prioritatea')
        .toContainText('Ridicată');
    });

    await test.step('Update: marchez task-ul ca finalizat', async () => {
      await tracker.completeTask(nou);
      await verifica(nou, { finalizat: true });
    });

    await test.step('Delete: șterg un task simulat', async () => {
      await tracker.deleteTask(deSters);
      await expect(tracker.taskRow(deSters), 'task-ul șters dispare')
        .toHaveCount(0);
      await expect(tracker.rows, 'rămân 3 task-uri').toHaveCount(3);
    });
  });
});

test.describe('Ex 4 – atașamente pentru raport', () => {
  test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

  test('Ex 4 – datele testului și captura ajung în raport', async (
    { page, tracker },
    testInfo,
  ) => {
    await expect(tracker.rows, 'lista simulată are 3 task-uri')
      .toHaveCount(3);

    const date = {
      aplicatie: 'QA Task Tracker Pro',
      incercare: testInfo.retry,
      taskuri: TASKURI_SIMULATE.map((task) => task.title),
    };
    await testInfo.attach('date-test.json', {
      body: JSON.stringify(date, null, 2),
      contentType: 'application/json',
    });
    await testInfo.attach('ecran-lista.png', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
  });
});

test.describe('Ex 5 – instabil controlat, în carantină', () => {
  // Carantină: tag @flaky + tichet; cel mult 2 reîncercări (RHP 2)
  test.describe.configure({ retries: 2 });

  test(
    'Ex 5 – lista cade din când în când',
    {
      tag: ['@flaky', '@repeat'],
      annotation: {
        type: 'issue',
        description: 'Serverul răspunde 500 la o cerere din trei',
      },
    },
    async ({ page, incarcare }, testInfo) => {
      await serverCareCadeDinCandInCand(page, testInfo);
      await incarcare.open();

      const tracker = new TaskTrackerPage(page);
      await expect(tracker.rows, 'lista vine de la serverul simulat')
        .toHaveCount(3, { timeout: 3_000 });
    },
  );
});

test.describe('Ex 6 – un test ușor de găsit în raport', () => {
  test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

  test(
    'Ex 6 – titlul paginii, pentru filtrul din raport',
    { tag: '@raport' },
    async ({ tracker }) => {
      await expect(tracker.page, 'titlul aplicației').toHaveTitle(
        'QA Task Tracker Pro',
      );
    },
  );
});
