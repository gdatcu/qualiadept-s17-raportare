import { test, expect } from '../fixtures/dovezi';

// Smoke pe lista REALĂ (jsonplaceholder): dacă serverul cade, fixture-ul
// dovezi atașează cereri-api.json și consola.txt la eșec.

test.describe('Smoke – Task Tracker pornește', { tag: '@smoke' }, () => {
  test('lista reală se încarcă cu cinci task-uri', async ({ tracker }) => {
    await test.step('Aștept lista de la server', async () => {
      await expect(tracker.spinner, 'spinner-ul dispare după încărcare')
        .toBeHidden();
      await expect(tracker.rows, 'serverul trimite cinci task-uri')
        .toHaveCount(5);
    });
    await test.step('Verific primul task real', async () => {
      await expect(
        tracker.taskRow('delectus aut autem'),
        'primul task real apare cu prioritatea implicită „Medie”',
      ).toContainText('Medie');
    });
  });

  test('titlul paginii este QA Task Tracker Pro', async ({ tracker }) => {
    await test.step('Verific titlul din tab', async () => {
      await expect(tracker.page, 'titlul paginii principale')
        .toHaveTitle('QA Task Tracker Pro');
    });
  });

  test('formularul pornește gol, cu Salvează dezactivat', async ({
    tracker,
  }) => {
    await test.step('Verific starea inițială', async () => {
      await expect(tracker.taskInput, 'câmpul pornește gol').toHaveValue('');
      await expect(tracker.prioritySelect, 'prioritatea implicită')
        .toHaveValue('medium');
      await expect(tracker.saveButton, 'fără text, nu poți salva')
        .toBeDisabled();
    });
    await test.step('Scriu un nume și butonul se activează', async () => {
      await tracker.taskInput.fill('Smoke: verific formularul');
      await expect(tracker.saveButton, 'cu text, poți salva')
        .toBeEnabled();
    });
  });
});
