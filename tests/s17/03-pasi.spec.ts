import { test, expect } from '../fixtures/dovezi';
import { TASKURI_SIMULATE, TODO_ID } from '../api/date';
import type { TaskTrackerPage } from '../pages/TaskTrackerPage';

// Trei task-uri simulate: aceleași la fiecare rulare
test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

const PRIMUL = 'Task simulat: verificare login';

// Pas reutilizabil. box: true = la eroare, raportul arată linia
// apelului test.step, nu linia din corpul pasului
async function adaugaTask(tracker: TaskTrackerPage, titlu: string) {
  await test.step(
    `Adaug task-ul „${titlu}”`,
    async () => {
      await tracker.addTask(titlu);
      await expect(tracker.taskRow(titlu)).toBeVisible();
    },
    { box: true },
  );
}

test.describe('3.1 pașii unui test, cu nume', () => {
  test('un task trece prin adăugare, finalizare, ștergere', async ({
    page,
    tracker,
    cereriPost,
  }) => {
    const titlu = 'Pași: raport de sprint';
    // DELETE simulat: ștergerea nu depinde de serverul public
    await page.route(TODO_ID, async (route) => {
      await route.fulfill({ status: 200, json: {} });
    });

    await test.step('Adaug task-ul cu prioritate ridicată', async () => {
      await tracker.addTask(titlu, 'high');
      await expect(tracker.taskRow(titlu)).toContainText('Ridicată');
      expect(cereriPost).toHaveLength(1);
    });

    await test.step('Marchez task-ul ca finalizat', async () => {
      await tracker.completeTask(titlu);
      await expect(tracker.taskTitle(titlu)).toContainClass('completed');
    });

    await test.step('Șterg task-ul din listă', async () => {
      await tracker.deleteTask(titlu);
      await expect(tracker.taskRow(titlu)).toHaveCount(0);
      await expect(tracker.rows).toHaveCount(3);
    });
  });

  test('pașii imbricați apar ca arbore în raport', async ({
    tracker,
    cereriPost,
  }) => {
    await test.step('Pregătesc două task-uri noi', async () => {
      await adaugaTask(tracker, 'Arbore: primul task');
      await adaugaTask(tracker, 'Arbore: al doilea task');
    });

    await test.step('Verific lista completă', async () => {
      await expect(tracker.rows).toHaveCount(5);
      expect(cereriPost).toHaveLength(2);
    });
  });

  test('un pas întoarce titlul task-ului creat', async ({
    tracker,
    cereriPost,
  }) => {
    const titlu = await test.step('Creez un task de lucru', async () => {
      const nou = 'Valoare: task creat într-un pas';
      await tracker.addTask(nou);
      await expect(tracker.taskRow(nou)).toBeVisible();
      return nou;
    });

    await test.step(`Finalizez „${titlu}”`, async () => {
      await tracker.completeTask(titlu);
      await expect(tracker.taskTitle(titlu)).toContainClass('completed');
    });
    expect(cereriPost[0]).toMatchObject({ title: titlu });
  });

  test('ștergerea are un pas cu timeout propriu', async ({
    page,
    tracker,
    verifica,
  }) => {
    await page.route(TODO_ID, async (route) => {
      await route.fulfill({ status: 200, json: {} });
    });
    // verifica (S14) își pune singur pasul „Verific task-ul …”
    await verifica(PRIMUL);

    await test.step(
      'Șterg primul task simulat',
      async () => {
        await tracker.deleteTask(PRIMUL);
        await expect(tracker.taskRow(PRIMUL)).toHaveCount(0);
      },
      { timeout: 10_000 },
    );
    await expect(tracker.rows).toHaveCount(2);
  });
});

test('ziua de lucru în pași exteriori și interiori', async ({
  page,
  tracker,
}) => {
  const dimineata = 'Zi: revizuiesc raportul de bug';
  const seara = 'Zi: curăț datele de test';
  await page.route(TODO_ID, async (route) => {
    await route.fulfill({ status: 200, json: {} });
  });

  await test.step('Pregătesc lucrul de azi', async () => {
    await adaugaTask(tracker, dimineata);
    await adaugaTask(tracker, seara);
  });

  await test.step('Închid ziua', async () => {
    await test.step(`Finalizez „${dimineata}”`, async () => {
      await tracker.completeTask(dimineata);
      await expect(tracker.taskTitle(dimineata)).toContainClass('completed');
    });
    await test.step(
      `Șterg „${seara}”`,
      async () => {
        await tracker.deleteTask(seara);
        await expect(tracker.taskRow(seara)).toHaveCount(0);
      },
      { timeout: 10_000 },
    );
  });

  await expect(tracker.rows).toHaveCount(4);
});

test('task-ul revizuit e salvat și finalizat', async ({
  tracker,
  cereriPost,
}) => {
  const titlu = 'Revizie: task nou';

  await test.step('Salvez task-ul nou', async () => {
    await tracker.addTask(titlu);
    await expect(tracker.taskRow(titlu), 'task-ul salvat apare în listă')
      .toBeVisible();
  });

  await test.step('Verific ce a trimis aplicația', async () => {
    expect(cereriPost[0], 'POST-ul pleacă nefinalizat')
      .toMatchObject({ title: titlu, completed: false });
  });

  await test.step('Marchez task-ul ca finalizat', async () => {
    await tracker.completeTask(titlu);
    await expect(tracker.taskTitle(titlu), 'titlul primește .completed')
      .toContainClass('completed');
  });
});
