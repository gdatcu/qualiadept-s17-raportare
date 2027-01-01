import { test, expect } from '../fixtures/dovezi';
import { TASKURI_SIMULATE } from '../api/date';

test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

test.describe('3.3 atașamente în raport', () => {
  test('captura listei se atașează ca Buffer', async ({
    tracker,
  }, testInfo) => {
    await expect(tracker.rows, 'lista simulată s-a încărcat')
      .toHaveCount(3);
    // Fără argumente, screenshot() întoarce imaginea în memorie
    const captura = await tracker.page.screenshot();
    await testInfo.attach('lista-initiala.png', {
      body: captura,
      contentType: 'image/png',
    });
  });

  test('captura salvată pe disc se atașează cu path', async ({
    page,
    tracker,
  }, testInfo) => {
    const titlu = 'Atașamente: captură după salvare';
    await tracker.addTask(titlu);
    await expect(tracker.taskRow(titlu)).toBeVisible();

    const cale = testInfo.outputPath('dupa-salvare.png');
    await page.screenshot({ path: cale });
    await testInfo.attach('dupa-salvare.png', { path: cale });
  });

  test('corpul POST ajunge în raport ca JSON', async ({
    tracker,
    cereriPost,
  }, testInfo) => {
    const titlu = 'Atașamente: corpul cererii';
    await tracker.addTask(titlu, 'high');
    await expect(tracker.taskRow(titlu)).toBeVisible();
    expect(cereriPost, 'aplicația trimite un singur POST').toHaveLength(1);

    await testInfo.attach('cerere-post.json', {
      body: JSON.stringify(cereriPost[0], null, 2),
      contentType: 'application/json',
    });
  });

  test('un pas își ține propriul atașament', async ({ tracker }) => {
    await test.step('Fotografiez lista înainte de modificări', async (
      step,
    ) => {
      await expect(tracker.rows).toHaveCount(3);
      await step.attach('lista-in-pas.png', {
        body: await tracker.page.screenshot(),
        contentType: 'image/png',
      });
    });
  });
});

test('lista serverului și captura pasului în raport', async ({
  tracker,
}, testInfo) => {
  await testInfo.attach('lista-server.json', {
    body: JSON.stringify(TASKURI_SIMULATE, null, 2),
    contentType: 'application/json',
  });

  const titlu = 'Atașamente: task salvat în pas';
  await test.step('Salvez un task și îl fotografiez', async (step) => {
    await tracker.addTask(titlu);
    await expect(tracker.taskRow(titlu)).toBeVisible();
    await step.attach('dupa-salvare-in-pas.png', {
      body: await tracker.page.screenshot(),
      contentType: 'image/png',
    });
  });
});

test('dosarul complet al unei salvări simulate', async ({
  tracker,
  cereriPost,
  dovezi,
}, testInfo) => {
  const titlu = 'Dosar: task cu toate dovezile';

  const corp = await test.step('Salvez task-ul, citesc cererea', async () => {
    await tracker.addTask(titlu, 'high');
    await expect(tracker.taskRow(titlu), 'task-ul salvat apare în listă')
      .toBeVisible();
    return cereriPost[0];
  });

  expect(corp, 'aplicația trimite titlul și prioritatea alese')
    .toMatchObject({ title: titlu, priority: 'high' });
  await testInfo.attach('corp-post.json', {
    body: JSON.stringify(corp, null, 2),
    contentType: 'application/json',
  });
  testInfo.annotations.push({
    type: 'notă',
    description: 'listă și POST simulate de fixture-urile din S16',
  });
  expect(
    dovezi.filter((c) => c.status === null),
    'nicio cerere API nu a căzut',
  ).toEqual([]);
});
