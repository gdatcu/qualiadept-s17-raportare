import { test, expect } from '../fixtures/dovezi';
import { TASKURI_SIMULATE } from '../api/date';
import { serverCareCadeOData } from '../helpers/instabil';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

// Instabilitate CONTROLATĂ (cap. 4): 500 la încercarea 0, date la
// reîncercare. Rezultat așteptat: flaky. În teste reale nu construiești
// așa ceva: găsești cauza și o repari.

test.describe('Instabil controlat – serverul cade o dată', () => {
  test.describe.configure({ retries: 2 });

  test(
    'lista simulată vine la a doua încercare',
    {
      tag: '@flaky',
      annotation: {
        type: 'issue',
        description: 'Serverul de date răspunde uneori 500 la prima cerere',
      },
    },
    async ({ page, incarcare }, testInfo) => {
      await serverCareCadeOData(page, testInfo);
      const tracker = new TaskTrackerPage(page);

      await test.step('Deschid pagina fără să aștept lista', async () => {
        await incarcare.open();
      });
      await test.step('Verific cele trei task-uri simulate', async () => {
        await expect(tracker.rows, 'lista simulată are 3 task-uri')
          .toHaveCount(3, { timeout: 3_000 });
      });
    },
  );

  test(
    'primul task simulat apare după reîncercare',
    {
      tag: '@flaky',
      annotation: [
        {
          type: 'issue',
          description: 'Serverul de date răspunde uneori 500 la prima cerere',
        },
        { type: 'motiv', description: 'Instabilitate controlată, cap. 4' },
      ],
    },
    async ({ page, incarcare }, testInfo) => {
      // Numărul încercării ajunge în raport, lângă test
      testInfo.annotations.push({
        type: 'incercare',
        description: `retry ${testInfo.retry}`,
      });
      await serverCareCadeOData(page, testInfo);
      const tracker = new TaskTrackerPage(page);

      await incarcare.open();

      await expect(incarcare.status, 'spinner-ul dispare când vin datele')
        .toBeHidden({ timeout: 3_000 });
      await expect(tracker.taskRow(TASKURI_SIMULATE[0].title))
        .toBeVisible();
    },
  );
});
