import { test, expect } from '../fixtures/dovezi';
import { TASKURI_SIMULATE } from '../api/date';

test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

// Tag-ul grupului se aplică tuturor testelor din el
test.describe('3.5 tag-uri și adnotări', { tag: '@s17' }, () => {
  test('lista simulată se încarcă la pornire', { tag: '@smoke' }, async ({
    tracker,
  }) => {
    await expect(tracker.rows, 'serverul simulat trimite 3 task-uri')
      .toHaveCount(3);
  });

  // Tag-ul poate sta și în titlu
  test('adăugarea rapidă a unui task @smoke', async ({ tracker }) => {
    const titlu = 'Taguri: task adăugat rapid';
    await tracker.addTask(titlu);
    await expect(tracker.taskRow(titlu), 'task-ul salvat apare în listă')
      .toBeVisible();
  });

  test(
    'Salvează rămâne dezactivat după salvare',
    {
      tag: ['@regresie', '@formular'],
      annotation: [
        {
          type: 'issue',
          description: 'TT-61: Salvează rămâne dezactivat după salvare',
        },
        {
          type: 'notă',
          description: 'Verificăm comportamentul actual, nu pe cel dorit',
        },
      ],
    },
    async ({ tracker, cereriPost }) => {
      await tracker.addTask('Taguri: verific butonul după salvare');
      await expect.poll(() => cereriPost.length).toBe(1);
      await expect(tracker.saveButton, 'butonul revine la „Salvează”')
        .toHaveText('Salvează');
      await expect(tracker.saveButton).toBeDisabled(); // TT-61
    },
  );

  test('adnotarea se adaugă în timpul rulării', async ({
    tracker,
  }, testInfo) => {
    await expect(tracker.rows).toHaveCount(3);
    testInfo.annotations.push({
      type: 'date',
      description: `lista simulată, proiectul ${testInfo.project.name}`,
    });
  });
});

test(
  'finalizarea unui task simulat se vede pe titlu',
  {
    tag: '@regresie',
    annotation: {
      type: 'issue',
      description: 'Checkbox-ul și .completed trebuie să fie sincronizate',
    },
  },
  async ({ tracker }, testInfo) => {
    const titlu = TASKURI_SIMULATE[1].title;
    await tracker.completeTask(titlu);
    await expect(tracker.taskTitle(titlu), 'titlul primește .completed')
      .toContainClass('completed');
    testInfo.annotations.push({ type: 'notă', description: titlu });
  },
);
