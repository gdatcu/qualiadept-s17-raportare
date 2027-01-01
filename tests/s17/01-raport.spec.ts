import { test, expect } from '../fixtures/api';

// Capitolul 1: teste VERZI, cu tag-uri și o adnotare. Le filtrezi în
// raportul HTML cu @smoke, !@lista, p:s17-exemple. Niciunul nu pică.

test(
  'pagina se deschide cu titlul corect',
  { tag: '@smoke' },
  async ({ tracker }) => {
    await expect(tracker.page).toHaveTitle('QA Task Tracker Pro');
  },
);

// Tag-ul poate sta și direct în titlu
test('lista reală are cinci task-uri @lista', async ({ tracker }) => {
  await expect(tracker.rows, 'serverul real trimite 5 task-uri')
    .toHaveCount(5);
});

// Tag-ul grupului se aplică fiecărui test din grup
test.describe('Adăugare de task-uri', { tag: '@lista' }, () => {
  test(
    'task nou cu prioritate ridicată',
    { tag: '@smoke' },
    async ({ tracker, cereriPost }) => {
      const nume = 'Raport: task cu prioritate ridicată';
      await tracker.addTask(nume, 'high');
      await expect(tracker.taskRow(nume)).toContainText('Ridicată');
      expect(cereriPost, 'un singur POST, simulat').toHaveLength(1);
    },
  );

  test(
    'câmpul se golește după salvare',
    {
      annotation: {
        type: 'nota',
        description: 'POST-ul e simulat de fixture-ul cereriPost',
      },
    },
    async ({ tracker, cereriPost }) => {
      const nume = 'Raport: câmp golit după salvare';
      await tracker.addTask(nume);
      await expect(tracker.taskRow(nume)).toBeVisible();
      await expect(tracker.taskInput).toHaveValue('');
      expect(cereriPost).toHaveLength(1);
    },
  );
});

test(
  'primul task real se poate finaliza',
  { tag: '@smoke' },
  async ({ tracker }) => {
    await tracker.completeTask('delectus aut autem');
    await expect(tracker.taskTitle('delectus aut autem'))
      .toHaveClass(/completed/);
  },
);
