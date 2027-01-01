import { test, expect } from '../fixtures/api';
import { TASKURI_SIMULATE } from '../api/date';

// Teste care TREC, scrise ca să ai ce citi în Trace Viewer.
// Rulare cu trace: npm run test:trace -- tests/s17/02-trace.spec.ts

test.describe('2.3 acțiuni și cereri reale', () => {
  test('adaug un task cu prioritate ridicată', async ({
    page,
    tracker,
  }) => {
    const titlu = 'Trace: task cu prioritate ridicată';
    // Pornești așteptarea ÎNAINTE de click, fără await
    const raspunsPost = page.waitForResponse(
      (raspuns) => raspuns.request().method() === 'POST',
    );

    await tracker.addTask(titlu, 'high');
    const raspuns = await raspunsPost;

    expect(raspuns.status()).toBe(201);
    await expect(tracker.taskRow(titlu)).toContainText('Ridicată');
    await expect(tracker.rows).toHaveCount(6);
  });

  test('finalizez și apoi șterg primul task real', async ({ tracker }) => {
    const titlu = 'delectus aut autem';

    await tracker.completeTask(titlu);
    await expect(tracker.taskTitle(titlu)).toContainClass('completed');

    await tracker.deleteTask(titlu);
    await expect(tracker.taskRow(titlu)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(4);
  });
});

test.describe('2.3 listă simulată prin fixture', () => {
  test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

  test('lista simulată are trei task-uri în trace', async ({ tracker }) => {
    await expect(tracker.rows).toHaveCount(3);
    const primul = TASKURI_SIMULATE[0].title;
    await expect(tracker.taskRow(primul)).toBeVisible();
  });

  test('locatorii descriși au nume lizibil în trace', async ({
    tracker,
    cereriPost,
  }) => {
    const titlu = 'Trace: task salvat prin butonul descris';
    const camp = tracker.taskInput.describe('Câmpul pentru task nou');
    const salveaza = tracker.saveButton.describe('Butonul Salvează');

    await camp.fill(titlu);
    await salveaza.click();

    await expect(tracker.taskRow(titlu)).toBeVisible();
    await expect.poll(() => cereriPost.length).toBe(1);
    expect(cereriPost[0]).toMatchObject({
      title: titlu,
      priority: 'medium',
    });
  });
});

test('două task-uri lasă două cereri POST în trace', async ({
  tracker,
  cereriPost,
}) => {
  const primul = 'Trace: primul task din două';
  const alDoilea = 'Trace: al doilea task din două';

  await tracker.addTask(primul, 'low');
  // Al doilea addTask abia după ce primul rând a apărut
  await expect(tracker.taskRow(primul)).toBeVisible();
  await tracker.addTask(alDoilea, 'high');
  await expect(tracker.taskRow(alDoilea)).toBeVisible();

  await expect.poll(() => cereriPost.length).toBe(2);
  expect(cereriPost[1]).toMatchObject({ priority: 'high' });
  await expect(tracker.rows).toHaveCount(7);
});
