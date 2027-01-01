import { test, expect } from '../fixtures/dovezi';
import { TASKURI_SIMULATE } from '../api/date';

test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

const [PRIMUL, AL_DOILEA, AL_TREILEA] = TASKURI_SIMULATE.map(
  (task) => task.title,
);

test.describe('3.2 mesaje care spun intenția', () => {
  test('lista simulată pornește cu trei task-uri', async ({ tracker }) => {
    await expect(tracker.rows, 'serverul simulat trimite 3 task-uri')
      .toHaveCount(3);
    await expect(
      tracker.taskRow(PRIMUL),
      'GET-ul ignoră prioritatea: fiecare rând pornește „Medie”',
    ).toContainText('Medie');
  });

  test('verificări soft pe fiecare rând al listei', async ({ tracker }) => {
    // Precondiție: fără listă, verificările de mai jos n-au sens
    await expect(tracker.rows, 'lista simulată s-a încărcat')
      .toHaveCount(3);

    // Independente: vrem să le vedem pe toate, chiar dacă una pică
    await expect
      .soft(tracker.taskRow(PRIMUL), 'rândul 1 are prioritatea implicită')
      .toContainText('Medie');
    await expect
      .soft(tracker.taskRow(AL_DOILEA), 'rândul 2 are prioritatea implicită')
      .toContainText('Medie');
    await expect
      .soft(tracker.taskTitle(AL_TREILEA), 'niciun task nu vine finalizat')
      .not.toContainClass('completed');
    await expect
      .soft(tracker.taskInput, 'câmpul de titlu pornește gol')
      .toHaveValue('');
  });

  test('prioritatea aleasă ajunge pe rândul nou', async ({
    tracker,
    cereriPost,
  }) => {
    const titlu = 'Mesaje: task cu prioritate scăzută';
    await tracker.addTask(titlu, 'low');

    await expect(
      tracker.taskRow(titlu),
      'rândul nou afișează prioritatea aleasă în formular',
    ).toContainText('Scăzută');
    expect(cereriPost[0], 'POST-ul trimite prioritatea „low”')
      .toMatchObject({ priority: 'low', title: titlu });
    await expect(tracker.taskInput, 'câmpul se golește după salvare')
      .toHaveValue('');
  });
});

test('task-ul urgent e verificat soft pe patru criterii', async ({
  tracker,
  cereriPost,
}) => {
  const titlu = 'Mesaje: incident în producție';
  await tracker.addTask(titlu, 'high');
  // Precondiție: aplicația a trimis exact o cerere de salvare
  await expect.poll(() => cereriPost.length).toBe(1);

  await expect
    .soft(tracker.taskRow(titlu), 'task-ul urgent apare în listă')
    .toBeVisible();
  await expect
    .soft(tracker.taskRow(titlu), 'prioritatea aleasă se vede pe rând')
    .toContainText('Ridicată');
  await expect
    .soft(tracker.taskTitle(titlu), 'un task nou nu e finalizat')
    .not.toContainClass('completed');
  await expect
    .soft(tracker.rows, 'lista crește cu un singur rând')
    .toHaveCount(4);
});
