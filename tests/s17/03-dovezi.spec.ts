import { test, expect } from '../fixtures/dovezi';

// Fără test.use: lista și salvarea vin de la serverul public

test('dovezi înregistrează GET-ul listei cu 200', async ({
  tracker,
  dovezi,
}) => {
  await expect(tracker.rows, 'serverul real trimite 5 task-uri')
    .toHaveCount(5);

  const getLista = () =>
    dovezi.filter(
      (c) => c.metoda === 'GET' && c.url.includes('_limit=5'),
    );
  await expect.poll(() => getLista().length).toBeGreaterThan(0);
  expect(getLista()[0].status, 'lista vine cu succes').toBe(200);
});

test('dovezi înregistrează POST-ul cu 201', async ({ tracker, dovezi }) => {
  const titlu = 'Dovezi: salvare pe serverul public';
  await tracker.addTask(titlu);
  await expect(tracker.taskRow(titlu)).toBeVisible();

  const posturi = () => dovezi.filter((c) => c.metoda === 'POST');
  await expect.poll(() => posturi().length).toBe(1);
  expect(posturi()[0].status, 'serverul confirmă crearea').toBe(201);
});
