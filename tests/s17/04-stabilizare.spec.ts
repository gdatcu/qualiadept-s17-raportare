import { test, expect } from '../fixtures/dovezi';
import { TASKURI_SIMULATE, TODO_ID } from '../api/date';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

// Tehnica 5: lista simulată pentru tot fișierul (S16).
// Tabloul de obiecte se scrie [TABLOU, { scope: 'test' }].
test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

test('două salvări la rând, pop-up-ul prins de handler', async ({
  tracker,
  cereriPost,
}) => {
  const primul = 'Prima salvare cu handler activ';
  const alDoilea = 'A doua salvare cu handler activ';
  // tracker.goto() a pus handler-ul pentru pop-up-ul Chaos
  await tracker.addTask(primul);
  // Între două addTask: așteptăm rândul primului (lecția din S14)
  await expect(tracker.taskRow(primul)).toBeVisible();
  await tracker.addTask(alDoilea);
  await expect(tracker.taskRow(alDoilea)).toBeVisible();

  await expect(tracker.rows).toHaveCount(5);
  await expect.poll(() => cereriPost.length).toBe(2);
});

test('pop-up-ul forțat cu ceasul e închis de handler', async ({
  page,
  incarcare,
  cereriPost,
}) => {
  const titlu = 'Salvare după pop-up-ul forțat';
  // Ceasul se instalează ÎNAINTE de navigare
  await page.clock.install();
  await incarcare.open(); // handler + goto('/'), lista simulată
  const tracker = new TaskTrackerPage(page);
  await expect(tracker.rows).toHaveCount(3);
  await page.clock.fastForward(6_000); // pop-up-ul apare la 2–6 s

  await tracker.addTask(titlu);

  await expect(tracker.taskRow(titlu)).toBeVisible();
  await expect(incarcare.promoDismiss).toBeHidden();
  await expect.poll(() => cereriPost.length).toBe(1);
});

test('titlu unic pentru fiecare rulare, cu Date.now()', async ({
  tracker,
  cereriPost,
}) => {
  // Titlu nou la fiecare rulare și reîncercare: nicio coliziune
  const titlu = `Task unic ${Date.now()}`;
  await tracker.addTask(titlu, 'high');

  await expect(tracker.taskRow(titlu)).toContainText('Ridicată');
  await expect(tracker.rows).toHaveCount(4);
  await expect.poll(() => cereriPost.length).toBe(1);
  expect(cereriPost[0]).toMatchObject({ title: titlu, priority: 'high' });
});

test('numărul de rânduri verificat web-first', async ({
  tracker,
  cereriPost,
}) => {
  const titlu = 'Rând numărat web-first';
  await tracker.addTask(titlu);

  // toHaveCount reîncearcă: rândul nou apare după răspunsul la POST
  await expect(tracker.rows).toHaveCount(4);
  await expect(tracker.taskRow(titlu)).toContainText('Medie');
  await expect.poll(() => cereriPost.length).toBe(1);
});

test('lista simulată are exact titlurile cunoscute', async ({
  tracker,
}) => {
  await expect(tracker.rows).toHaveCount(TASKURI_SIMULATE.length);
  for (const task of TASKURI_SIMULATE) {
    await expect(tracker.taskTitle(task.title)).toBeVisible();
  }
});

test('două task-uri noi, fiecare cu titlu unic', async ({
  tracker,
  cereriPost,
}) => {
  const sufix = Date.now();
  const primul = `Primul task ${sufix}`;
  const alDoilea = `Al doilea task ${sufix}`;
  await tracker.addTask(primul);
  await expect(tracker.taskRow(primul)).toBeVisible();
  await tracker.addTask(alDoilea);
  await expect(tracker.taskRow(alDoilea)).toBeVisible();

  await expect(tracker.rows).toHaveCount(5);
  await expect
    .poll(() => cereriPost.map((c) => c.title))
    .toEqual([primul, alDoilea]);
});

test('ștergere după pop-up-ul forțat, fără rețea', async ({
  page,
  incarcare,
}) => {
  const deSters = TASKURI_SIMULATE[1].title;
  await page.route(TODO_ID, async (route) => {
    if (route.request().method() !== 'DELETE') {
      await route.fallback();
      return;
    }
    await route.fulfill({ status: 200, json: {} });
  });
  await page.clock.install();
  await incarcare.open();
  const tracker = new TaskTrackerPage(page);
  await expect(tracker.rows).toHaveCount(3);
  await page.clock.fastForward(6_000);

  await tracker.deleteTask(deSters);

  await expect(tracker.taskRow(deSters)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(2);
});

test('salvare verificată fără așteptări fixe', async ({
  tracker,
  cereriPost,
}) => {
  const titlu = `Task salvat ${Date.now()}`;
  await tracker.addTask(titlu);

  await expect(tracker.taskRow(titlu)).toBeVisible();
  await expect(tracker.rows).toHaveCount(4);
  await expect.poll(() => cereriPost.length).toBe(1);
});

test('fiecare test își creează propriul task', async ({
  page,
  tracker,
  cereriPost,
}) => {
  const titlu = `Task propriu ${Date.now()}`;
  await page.route(TODO_ID, async (route) => {
    if (route.request().method() !== 'DELETE') {
      await route.fallback();
      return;
    }
    await route.fulfill({ status: 200, json: {} });
  });
  await tracker.addTask(titlu);
  await expect(tracker.taskRow(titlu)).toBeVisible();

  await tracker.deleteTask(titlu);

  await expect(tracker.taskRow(titlu)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(3);
  await expect.poll(() => cereriPost.length).toBe(1);
});
